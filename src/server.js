import {sanitizePNG} from './photo.js';
const HTML = "__PAGE__";
const secureHeaders={ 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()', 'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; object-src 'none'"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...secureHeaders,'Content-Type':'application/json; charset=utf-8'}});
const id=()=>crypto.randomUUID();
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status});};
const clean=(v,max=200)=>String(v??'').trim().slice(0,max);
function publicProfile(p){if(!p)return null;const {consent_at,updated_at,moderation_note,...rest}=p;return {...rest,languages:JSON.parse(p.languages||'[]'),relocate:!!p.relocate,visible:!!p.visible,photo_private:!!p.photo_private,show_activity:!!p.show_activity,suspended:!!p.suspended};}
export function validateProfile(p){
  const age=Number(p.age);if(!Number.isInteger(age)||age<18||age>100)fail('Please enter an age between 18 and 100.');
  if(!clean(p.name,60))fail('Please enter your display name.');
  if(!['woman','man'].includes(p.gender)||!['woman','man'].includes(p.seeking))fail('Please choose your profile and partner preferences.');
  if(p.consent!==true)fail('Your explicit consent is required to create a matchmaking profile.');
  return {name:clean(p.name,60),age,gender:p.gender,seeking:p.seeking,city:clean(p.city,80),country:clean(p.country,80),languages:JSON.stringify((Array.isArray(p.languages)?p.languages:[]).map(x=>clean(x,40)).filter(Boolean).slice(0,8)),occupation:clean(p.occupation,80),bio:clean(p.bio,1200),timeline:['soon','year','flexible'].includes(p.timeline)?p.timeline:'flexible',relocate:p.relocate?1:0};
}
export default {async fetch(request,env){
  const url=new URL(request.url);if(!url.pathname.startsWith('/api/'))return new Response(HTML,{headers:{...secureHeaders,'Content-Type':'text/html; charset=utf-8'}});
  try{
    const uid=request.headers.get('oai-authenticated-user-id');
    if(!uid)return json({error:'Sign in to save your profile and connect with members.',code:'signin'},401);
    if(!env.DB)return json({error:'Member storage is not available yet. Please try again shortly.'},503);
    const path=url.pathname;
    const admin=String(env.ADMIN_EMAILS||'').split(',').map(e=>e.trim().toLowerCase()).filter(Boolean).includes((request.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase());
    const upload=path==='/api/photo'&&request.method==='POST';
    if(request.method!=='GET'){
      if(request.headers.get('Origin')!==url.origin)fail('Request origin is not allowed.',403);
      if(!upload&&!request.headers.get('content-type')?.includes('application/json'))fail('JSON request required.',415);
      if(upload&&request.headers.get('content-type')!=='image/png')fail('Upload a PNG image.',415);
      if(Number(request.headers.get('content-length')||0)>(upload?3*1024*1024:12000))fail('Request is too large.',413);
    }
    const db=env.DB;
    const one=async(sql,...args)=>db.prepare(sql).bind(...args).first();
    const all=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
    const run=async(sql,...args)=>db.prepare(sql).bind(...args).run();
    let payload={};if(request.method!=='GET'&&!upload){const body=await request.text();if(body.length>12000)fail('Request is too large.',413);try{payload=JSON.parse(body)}catch{fail('Invalid JSON.')}}
    const self=()=>one('SELECT * FROM profiles WHERE user_id=?',uid);
    const blocked=async(other)=>!!await one('SELECT 1 FROM blocks WHERE (blocker=? AND blocked=?) OR (blocker=? AND blocked=?)',uid,other,other,uid);
    const eligible=p=>p&&p.moderation_status==='approved'&&!p.suspended;
    const authorizedMatch=async(mid)=>{const m=await one('SELECT * FROM matches WHERE id=? AND (user_a=? OR user_b=?)',mid,uid,uid);if(!m)fail('Conversation not found.',404);const other=m.user_a===uid?m.user_b:m.user_a;if(await blocked(other)||!eligible(await self())||!eligible(await one('SELECT * FROM profiles WHERE user_id=?',other)))fail('This conversation is unavailable.',403);return m;};
    const decorate=async(rows)=>{
      if(!rows.length)return [];const photos=await all(`SELECT id,user_id FROM photos WHERE status='approved' AND user_id IN (${rows.map(()=>'?').join(',')})`,...rows.map(p=>p.user_id));
      const pairs=await all('SELECT user_a,user_b FROM matches WHERE user_a=? OR user_b=?',uid,uid);const matched=new Set(pairs.map(m=>m.user_a===uid?m.user_b:m.user_a));
      return rows.map(p=>({...publicProfile(p),photo_id:(!p.photo_private||p.user_id===uid||matched.has(p.user_id))?(photos.find(ph=>ph.user_id===p.user_id)?.id||null):null}));
    };
    const audit=(target,action,note)=>db.prepare('INSERT INTO moderation_actions(id,admin_id,target_id,action,note) VALUES (?,?,?,?,?)').bind(id(),uid,target,action,note);
    if(path.startsWith('/api/admin/')){
      if(!admin)fail('Administrator access required.',403);
      if(path==='/api/admin/overview'&&request.method==='GET'){
        const profiles=await all('SELECT * FROM profiles ORDER BY updated_at DESC LIMIT 200');
        const photos=await all('SELECT ph.id,ph.user_id,ph.status,ph.note,ph.created_at,p.name FROM photos ph JOIN profiles p ON p.user_id=ph.user_id ORDER BY ph.created_at DESC LIMIT 200');
        const reports=await all('SELECT r.*,p.name AS reported_name,s.name AS reporter_name FROM reports r LEFT JOIN profiles p ON p.user_id=r.reported LEFT JOIN profiles s ON s.user_id=r.reporter ORDER BY r.created_at DESC LIMIT 200');
        const actions=await all('SELECT id,target_id,action,note,created_at FROM moderation_actions ORDER BY created_at DESC,rowid DESC LIMIT 50');
        return json({profiles:profiles.map(p=>({...publicProfile(p),moderation_note:p.moderation_note})),photos,reports,actions});
      }
      if(path==='/api/admin/action'&&request.method==='POST'){
        const target=clean(payload.target,100),action=clean(payload.action,30),note=clean(payload.note,500);
        if(['approve_profile','reject_profile','suspend','restore'].includes(action)){
          const p=await one('SELECT * FROM profiles WHERE user_id=?',target);if(!p)fail('Profile not found.',404);
          if(['reject_profile','suspend'].includes(action)&&!note)fail('A reason is required.');
          const update=action==='suspend'?db.prepare('UPDATE profiles SET suspended=1,moderation_note=? WHERE user_id=?').bind(note,target):action==='restore'?db.prepare("UPDATE profiles SET suspended=0,moderation_status='pending',moderation_note=? WHERE user_id=?").bind(note,target):db.prepare('UPDATE profiles SET moderation_status=?,moderation_note=? WHERE user_id=?').bind(action==='approve_profile'?'approved':'rejected',note,target);
          await db.batch([update,audit(target,action,note)]);return json({ok:true});
        }
        if(['approve_photo','reject_photo'].includes(action)){
          if(!await one('SELECT id FROM photos WHERE id=?',target))fail('Photo not found.',404);
          if(action==='reject_photo'&&!note)fail('A reason is required.');
          await db.batch([db.prepare('UPDATE photos SET status=?,note=? WHERE id=?').bind(action==='approve_photo'?'approved':'rejected',note,target),audit(target,action,note)]);return json({ok:true});
        }
        if(['resolve_report','reopen_report'].includes(action)){
          if(!await one('SELECT id FROM reports WHERE id=?',target))fail('Report not found.',404);
          await db.batch([db.prepare('UPDATE reports SET status=? WHERE id=?').bind(action==='resolve_report'?'resolved':'open',target),audit(target,action,note)]);return json({ok:true});
        }
        fail('Unknown moderation action.');
      }
      return json({error:'Not found.'},404);
    }
    if(path==='/api/state'&&request.method==='GET'){
      const raw=await self();const profile=raw?{...publicProfile(raw),moderation_note:raw.moderation_note}:null;
      const saved=await all('SELECT profile_id FROM saved_profiles WHERE user_id=?',uid);
      const sent=await all('SELECT recipient FROM interests WHERE sender=?',uid);
      const blockedIds=await all('SELECT blocked FROM blocks WHERE blocker=?',uid);
      const photo=await one('SELECT id,status,note,created_at FROM photos WHERE user_id=?',uid);
      return json({profile,photo,admin,saved:saved.map(x=>x.profile_id),sent:sent.map(x=>x.recipient),blocked:blockedIds.map(x=>x.blocked)});
    }
    const meNow=await self();if(meNow?.suspended&&!['/api/export','/api/delete'].includes(path))fail('Your account is suspended. You may export or delete your data.',403);
    if(path==='/api/photo'&&request.method==='POST'){
      if(!meNow)fail('Create your profile before uploading a photo.');if(!env.BUCKET)fail('Photo storage is unavailable.',503);
      const reader=request.body?.getReader();if(!reader)fail('Choose a photo.');const chunks=[];let length=0;
      while(true){const part=await reader.read();if(part.done)break;length+=part.value.byteLength;if(length>3*1024*1024){await reader.cancel();fail('Photo exceeds 3 MB.',413);}chunks.push(part.value);}
      const bytes=new Uint8Array(length);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length;}const canonical=sanitizePNG(bytes);
      const photoId=id(),key='photos/'+photoId+'.png',old=await one('SELECT object_key FROM photos WHERE user_id=?',uid);
      await env.BUCKET.put(key,canonical,{httpMetadata:{contentType:'image/png'}});
      try{await run("INSERT INTO photos(id,user_id,object_key) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET id=excluded.id,object_key=excluded.object_key,status='pending',note='',created_at=CURRENT_TIMESTAMP",photoId,uid,key);}catch(e){await env.BUCKET.delete(key);throw e;}
      if(old)await env.BUCKET.delete(old.object_key);return json({photo:{id:photoId,status:'pending',note:''}});
    }
    if(path==='/api/photo/remove'&&request.method==='POST'){
      const old=await one('SELECT object_key FROM photos WHERE user_id=?',uid);if(old){if(!env.BUCKET)fail('Photo storage unavailable.',503);await env.BUCKET.delete(old.object_key);await run('DELETE FROM photos WHERE user_id=?',uid);}return json({ok:true});
    }
    if(path.startsWith('/api/photos/')&&request.method==='GET'){
      const photo=await one('SELECT * FROM photos WHERE id=?',path.slice('/api/photos/'.length));if(!photo)fail('Photo not found.',404);
      if(!admin&&photo.user_id!==uid){
        const p=await one('SELECT * FROM profiles WHERE user_id=?',photo.user_id);const match=await one('SELECT 1 FROM matches WHERE (user_a=? AND user_b=?) OR (user_a=? AND user_b=?)',uid,photo.user_id,photo.user_id,uid);
        if(!eligible(meNow)||!eligible(p)||photo.status!=='approved'||await blocked(photo.user_id)||(!p.visible&&!match)||(p.photo_private&&!match))fail('Photo not found.',404);
      }
      if(!env.BUCKET)fail('Photo storage unavailable.',503);const object=await env.BUCKET.get(photo.object_key);if(!object)fail('Photo not found.',404);
      return new Response(object.body,{headers:{...secureHeaders,'Content-Type':'image/png','Content-Disposition':'inline; filename="profile.png"','Cross-Origin-Resource-Policy':'same-origin'}});
    }
    if(path==='/api/profile'&&request.method==='POST'){
      const p=validateProfile(payload);
      await run(`INSERT INTO profiles (user_id,name,age,gender,seeking,city,country,languages,occupation,bio,timeline,relocate,consent_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET name=excluded.name,age=excluded.age,gender=excluded.gender,seeking=excluded.seeking,city=excluded.city,country=excluded.country,languages=excluded.languages,occupation=excluded.occupation,bio=excluded.bio,timeline=excluded.timeline,relocate=excluded.relocate,moderation_status='pending',moderation_note='',updated_at=CURRENT_TIMESTAMP`,uid,p.name,p.age,p.gender,p.seeking,p.city,p.country,p.languages,p.occupation,p.bio,p.timeline,p.relocate,new Date().toISOString());
      return json({profile:publicProfile(await self())});
    }
    if(path==='/api/privacy'&&request.method==='POST'){
      if(!await self())fail('Create a profile first.');
      await run('UPDATE profiles SET visible=?,photo_private=?,show_activity=?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?',payload.visible?1:0,payload.photo_private?1:0,payload.show_activity?1:0,uid);
      return json({profile:publicProfile(await self())});
    }
    if(path==='/api/discover'&&request.method==='GET'){
      const me=await self();if(!eligible(me))return json({profiles:[]});
      const rows=await all(`SELECT p.* FROM profiles p WHERE p.user_id<>? AND p.visible=1 AND p.moderation_status='approved' AND p.suspended=0 AND p.gender=? AND p.seeking=? AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker=? AND b.blocked=p.user_id) OR (b.blocker=p.user_id AND b.blocked=?)) ORDER BY p.updated_at DESC LIMIT 100`,uid,me.seeking,me.gender,uid,uid);
      return json({profiles:await decorate(rows)});
    }
    if(path==='/api/interest'&&request.method==='POST'){
      const me=await self();if(!me||!me.visible)fail('Create a visible profile before sending an interest.');if(!eligible(me))fail('Your profile must be approved before connecting.',403);
      const other=clean(payload.user_id,100);if(other===uid||other.startsWith('demo-'))fail('Sample profiles cannot receive interests.');
      const target=await one('SELECT * FROM profiles WHERE user_id=? AND visible=1',other);
      if(!eligible(target)||await blocked(other))fail('This profile is unavailable.',404);
      if(target.gender!==me.seeking||target.seeking!==me.gender)fail('Partner preferences do not align.');
      const count=await one("SELECT COUNT(*) AS n FROM interests WHERE sender=? AND created_at>=datetime('now','-1 day')",uid);
      if(count.n>=25)fail('Daily interest limit reached. Please try again tomorrow.',429);
      await run('INSERT OR IGNORE INTO interests(sender,recipient) VALUES (?,?)',uid,other);
      let match=null;if(await one('SELECT 1 FROM interests WHERE sender=? AND recipient=?',other,uid)){
        const [a,b]=[uid,other].sort();await run('INSERT OR IGNORE INTO matches(id,user_a,user_b) VALUES (?,?,?)',id(),a,b);match=await one('SELECT * FROM matches WHERE user_a=? AND user_b=?',a,b);
      }
      return json({sent:true,match});
    }
    if(path==='/api/connections'&&request.method==='GET'){
      if(!eligible(meNow))return json({matches:[],incoming:[]});
      const rows=await all(`SELECT m.id AS match_id,m.created_at AS matched_at,p.* FROM matches m JOIN profiles p ON p.user_id=CASE WHEN m.user_a=? THEN m.user_b ELSE m.user_a END WHERE (m.user_a=? OR m.user_b=?) AND p.moderation_status='approved' AND p.suspended=0 AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker=? AND b.blocked=p.user_id) OR (b.blocker=p.user_id AND b.blocked=?)) ORDER BY m.created_at DESC`,uid,uid,uid,uid,uid);
      const incoming=await all(`SELECT p.* FROM interests i JOIN profiles p ON p.user_id=i.sender WHERE i.recipient=? AND p.visible=1 AND p.moderation_status='approved' AND p.suspended=0 AND NOT EXISTS(SELECT 1 FROM interests r WHERE r.sender=? AND r.recipient=i.sender) AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker=? AND b.blocked=p.user_id) OR (b.blocker=p.user_id AND b.blocked=?))`,uid,uid,uid,uid);
      return json({matches:await decorate(rows),incoming:await decorate(incoming)});
    }
    if(path==='/api/messages'&&request.method==='GET'){
      const mid=clean(url.searchParams.get('match'),100);await authorizedMatch(mid);
      const rows=await all('SELECT id,sender,body,created_at FROM (SELECT rowid AS seq,* FROM messages WHERE match_id=? ORDER BY created_at DESC,rowid DESC LIMIT 200) ORDER BY created_at ASC,seq ASC',mid);
      return json({messages:rows.map(m=>({...m,mine:m.sender===uid,sender:undefined}))});
    }
    if(path==='/api/messages'&&request.method==='POST'){
      const mid=clean(payload.match_id,100);await authorizedMatch(mid);const body=clean(payload.body,2000);if(!body)fail('Write a message first.');
      const count=await one("SELECT COUNT(*) AS n FROM messages WHERE sender=? AND created_at>=datetime('now','-1 minute')",uid);if(count.n>=20)fail('Please wait before sending more messages.',429);
      await run('INSERT INTO messages(id,match_id,sender,body) VALUES (?,?,?,?)',id(),mid,uid,body);return json({sent:true});
    }
    if(path==='/api/save'&&request.method==='POST'){
      const other=clean(payload.user_id,100);if(payload.saved)await run('INSERT OR IGNORE INTO saved_profiles(user_id,profile_id) VALUES (?,?)',uid,other);else await run('DELETE FROM saved_profiles WHERE user_id=? AND profile_id=?',uid,other);return json({saved:!!payload.saved});
    }
    if(path==='/api/block'&&request.method==='POST'){
      const other=clean(payload.user_id,100);if(!other||other===uid)fail('Invalid profile.');
      if(payload.blocked===false)await run('DELETE FROM blocks WHERE blocker=? AND blocked=?',uid,other);
      else await run('INSERT OR IGNORE INTO blocks(blocker,blocked) VALUES (?,?)',uid,other);return json({ok:true});
    }
    if(path==='/api/report'&&request.method==='POST'){
      const reason=clean(payload.reason,500),other=clean(payload.user_id,100);if(!reason||!other||other===uid)fail('Please provide a report reason.');
      const count=await one("SELECT COUNT(*) AS n FROM reports WHERE reporter=? AND created_at>=datetime('now','-1 day')",uid);if(count.n>=10)fail('Daily report limit reached.',429);
      await run('INSERT INTO reports(id,reporter,reported,reason) VALUES (?,?,?,?)',id(),uid,other,reason);return json({ok:true});
    }
    if(path==='/api/export'&&request.method==='GET'){
      return json({profile:publicProfile(await self()),photo:await one('SELECT id,status,note,created_at FROM photos WHERE user_id=?',uid),interests:await all('SELECT * FROM interests WHERE sender=?',uid),messages:await all('SELECT * FROM messages WHERE sender=?',uid),saved:await all('SELECT profile_id FROM saved_profiles WHERE user_id=?',uid),blocks:await all('SELECT blocked FROM blocks WHERE blocker=?',uid),reports:await all('SELECT reported,reason,created_at FROM reports WHERE reporter=?',uid)});
    }
    if(path==='/api/delete'&&request.method==='POST'){
      if(payload.confirm!=='DELETE')fail('Deletion confirmation is required.');
      const photo=await one('SELECT object_key FROM photos WHERE user_id=?',uid);if(photo){if(!env.BUCKET)fail('Photo storage unavailable. Please retry deletion shortly.',503);await env.BUCKET.delete(photo.object_key);}
      const statements=[['DELETE FROM messages WHERE sender=? OR match_id IN (SELECT id FROM matches WHERE user_a=? OR user_b=?)',[uid,uid,uid]],['DELETE FROM matches WHERE user_a=? OR user_b=?',[uid,uid]],['DELETE FROM interests WHERE sender=? OR recipient=?',[uid,uid]],['DELETE FROM blocks WHERE blocker=? OR blocked=?',[uid,uid]],['DELETE FROM saved_profiles WHERE user_id=? OR profile_id=?',[uid,uid]],['DELETE FROM reports WHERE reporter=?',[uid]],['DELETE FROM profiles WHERE user_id=?',[uid]]];
      await db.batch(statements.map(([sql,args])=>db.prepare(sql).bind(...args)));return json({deleted:true});
    }
    return json({error:'Not found.'},404);
  }catch(e){if(!e.status)console.error('MuslimMate API failure',e.message);return json({error:e.status?e.message:'Something went wrong. Please try again.'},e.status||500);}
}};
