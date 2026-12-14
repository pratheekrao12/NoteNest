// Run with npm run test:integration after npm install. Isolated disposable DB.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {io} from 'socket.io-client';
import {randomBytes} from 'node:crypto';
const reserve=createServer();reserve.listen(0,'127.0.0.1');await once(reserve,'listening');const port=reserve.address().port;await new Promise(r=>reserve.close(r));
const child=spawn(process.execPath,['server/index.js'],{env:{...process.env,NODE_ENV:'test',PORT:String(port),SQLITE_PATH:':memory:',DATABASE_URL:''},stdio:'inherit'});
const base=`http://127.0.0.1:${port}`, workspace=randomBytes(24).toString('hex'),other=randomBytes(24).toString('hex');let a,b,c;
const request=(path='/notes',method='GET',body,space=workspace)=>fetch(base+path,{method,headers:{'content-type':'application/json','x-workspace':space},body:body===undefined?undefined:JSON.stringify(body)});
const event=(socket,name)=>new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{socket.off(name,onEvent);reject(Error(`Timed out: ${name}`));},5000);function onEvent(...args){clearTimeout(timeout);resolve(args);}socket.once(name,onEvent);});
try{for(let i=0;i<100;i++){try{if((await fetch(base+'/health')).ok)break;}catch{}if(i===99)throw Error('Server startup failed');await new Promise(r=>setTimeout(r,100));}
 a=io(base,{auth:{workspace},autoConnect:false});b=io(base,{auth:{workspace},autoConnect:false});c=io(base,{auth:{workspace:other},autoConnect:false});await Promise.all([a,b,c].map(s=>{const p=event(s,'connect');s.connect();return p;}));
 let leaks=0;c.on('notes:changed',()=>leaks++);
 const n={title:'Integration test',content:'# Hello',tags:['Test'],colour:'mint',pinned:false};
 assert.equal((await request('/notes','POST',{...n,title:''})).status,400);
 const createdEvents=Promise.all([event(a,'notes:changed'),event(b,'notes:changed')]);const response=await request('/notes','POST',n);assert.equal(response.status,201);const saved=await response.json();await createdEvents;
 assert.ok((await (await request()).json()).some(x=>x.id===saved.id));assert.equal((await request(`/notes/${saved.id}`,'PUT',n,other)).status,404);
 const updateEvents=Promise.all([event(a,'notes:changed'),event(b,'notes:changed')]);assert.equal((await request(`/notes/${saved.id}`,'PUT',{...n,pinned:true})).status,200);await updateEvents;
 assert.equal((await request('/notes/nonexistent','PUT',n)).status,404);
 const deleteEvents=Promise.all([event(a,'notes:changed'),event(b,'notes:changed')]);assert.equal((await request(`/notes/${saved.id}`,'DELETE')).status,204);await deleteEvents;assert.equal((await request(`/notes/${saved.id}`,'DELETE')).status,404);assert.equal(leaks,0);
 console.log('PASS: HTTP CRUD, edge cases, workspace isolation, and create/update/delete notifications in two clients.');
}finally{a?.disconnect();b?.disconnect();c?.disconnect();child.kill();}
