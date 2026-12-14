import {seedNotes} from './model.js';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
export async function createStore(url,filename=process.env.SQLITE_PATH||'data/notes.sqlite'){
 if(!url){
  if(process.env.NODE_ENV==='production'&&!process.env.SQLITE_PATH)throw Error('Configure DATABASE_URL or a persistent SQLITE_PATH in production');
  const {DatabaseSync}=await import('node:sqlite');
  if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true});
  const db=new DatabaseSync(filename);db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS notes(workspace TEXT NOT NULL REFERENCES workspaces(id),id TEXT NOT NULL,note TEXT NOT NULL,PRIMARY KEY(workspace,id));');
  const add=db.prepare('INSERT INTO notes VALUES(?,?,?)');
  function ensure(w){db.exec('BEGIN IMMEDIATE');try{if(db.prepare('INSERT OR IGNORE INTO workspaces VALUES(?)').run(w).changes)for(const n of seedNotes())add.run(w,n.id,JSON.stringify(n));db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
  return {list:async w=>{ensure(w);return db.prepare('SELECT note FROM notes WHERE workspace=?').all(w).map(r=>JSON.parse(r.note));},add:async(w,n)=>{ensure(w);add.run(w,n.id,JSON.stringify(n));return n;},update:async(w,id,n)=>{ensure(w);const r=db.prepare('UPDATE notes SET note=json_patch(note,?) WHERE workspace=? AND id=? RETURNING note').get(JSON.stringify(n),w,id);return r?JSON.parse(r.note):null;},remove:async(w,id)=>{ensure(w);return !!db.prepare('DELETE FROM notes WHERE workspace=? AND id=?').run(w,id).changes;},close:()=>db.close()};
 }
 const {default:pg}=await import('pg');
 const pool=new pg.Pool({connectionString:url,...(process.env.DATABASE_SSL==='true'?{ssl:{rejectUnauthorized:process.env.DATABASE_SSL_VERIFY!=='false'}}:{})});
 await pool.query('CREATE TABLE IF NOT EXISTS nn_workspaces (id text PRIMARY KEY); CREATE TABLE IF NOT EXISTS nn_notes (workspace text NOT NULL REFERENCES nn_workspaces(id) ON DELETE CASCADE, id text NOT NULL, note jsonb NOT NULL, PRIMARY KEY(workspace,id));');
 async function ensure(w){const c=await pool.connect();try{await c.query('BEGIN');const r=await c.query('INSERT INTO nn_workspaces(id) VALUES($1) ON CONFLICT DO NOTHING RETURNING id',[w]);if(r.rowCount)for(const n of seedNotes())await c.query('INSERT INTO nn_notes VALUES($1,$2,$3)',[w,n.id,n]);await c.query('COMMIT');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
 return {list:async w=>{await ensure(w);return (await pool.query('SELECT note FROM nn_notes WHERE workspace=$1',[w])).rows.map(r=>r.note);},add:async(w,n)=>{await ensure(w);await pool.query('INSERT INTO nn_notes VALUES($1,$2,$3)',[w,n.id,n]);return n;},update:async(w,id,n)=>{await ensure(w);return (await pool.query('UPDATE nn_notes SET note=note || $3::jsonb WHERE workspace=$1 AND id=$2 RETURNING note',[w,id,JSON.stringify(n)])).rows[0]?.note??null;},remove:async(w,id)=>{await ensure(w);return !!(await pool.query('DELETE FROM nn_notes WHERE workspace=$1 AND id=$2',[w,id])).rowCount;},close:()=>pool.end()};
}
