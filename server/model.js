import {randomUUID} from 'node:crypto';
export const colours=['sand','mint','lavender','rose','sky','plain'];
export const workspaceValid=s=>typeof s==='string' && /^[a-zA-Z0-9_-]{20,80}$/.test(s);
export function validateNote(body){
 if(!body || typeof body!=='object' || Array.isArray(body)) throw Error('Note must be an object.');
 if(typeof body.title!=='string'||!body.title.trim()||body.title.length>120) throw Error('Title is required (1–120 characters).');
 if(typeof body.content!=='string'||body.content.length>20000) throw Error('Content must be text (up to 20,000 characters).');
 if(!Array.isArray(body.tags)||body.tags.length>12||body.tags.some(t=>typeof t!=='string'||!t.trim()||t.length>30)) throw Error('Use up to 12 tags, each 1–30 characters.');
 if(!colours.includes(body.colour)||typeof body.pinned!=='boolean') throw Error('Invalid colour or pinned value.');
 return {title:body.title.trim(),content:body.content,tags:[...new Set(body.tags.map(t=>t.trim()))],colour:body.colour,pinned:body.pinned};
}
export function makeNote(body){return {id:randomUUID(),...validateNote(body),createdAt:new Date().toISOString()};}
export function seedNotes(){return [
 makeNote({title:'Welcome to your nest',content:'# A little space for big ideas\nCapture thoughts, organise them with tags, and open a second tab to see live sync in action.\n\n**Try editing this note!**',tags:['Getting started'],colour:'sand',pinned:true}),
 makeNote({title:'A productive day',content:'- [ ] Review lecture notes\n- [ ] Finish lab assignment\n- [x] Take a short walk',tags:['Personal','College'],colour:'mint',pinned:true}),
 makeNote({title:'Project ideas',content:'Build something useful. Keep the interface simple. Test the edge cases.',tags:['College'],colour:'lavender',pinned:false}),
 makeNote({title:'Weekend reading',content:'## To explore\n- Design systems\n- Real-time web applications\n- Markdown shortcuts',tags:['Personal'],colour:'sky',pinned:false})];}
