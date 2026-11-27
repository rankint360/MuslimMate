import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function createDB(filename=':memory:'){
 const sqlite=new DatabaseSync(filename);sqlite.exec('PRAGMA foreign_keys=ON;');
 const exists=sqlite.prepare("SELECT 1 FROM sqlite_master WHERE name='profiles'").get();
 if(!exists)sqlite.exec(readFileSync(new URL('../drizzle/0000_muslimmate.sql',import.meta.url),'utf8'));
 const hasModeration=sqlite.prepare('PRAGMA table_info(profiles)').all().some(c=>c.name==='moderation_status');
 if(!hasModeration)sqlite.exec(readFileSync(new URL('../drizzle/0001_moderation_photos.sql',import.meta.url),'utf8'));
 const db={prepare(sql){return {args:[],bind(...args){this.args=args;return this},async first(){return sqlite.prepare(sql).get(...this.args)||null},async all(){return {results:sqlite.prepare(sql).all(...this.args)}},async run(){return sqlite.prepare(sql).run(...this.args)}}},async batch(statements){sqlite.exec('BEGIN');try{const results=[];for(const statement of statements)results.push(await statement.run());sqlite.exec('COMMIT');return results}catch(e){sqlite.exec('ROLLBACK');throw e}},close(){sqlite.close()}};return db;
}
