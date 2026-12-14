import {createApp} from '../server/app.js';
import {createStore} from '../server/store.js';

let store;

function getStore() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw Object.assign(new Error('NoteNest storage is unavailable. Connect a PostgreSQL database to this Vercel project.'), {status: 503});
  }

  store ??= createStore(url).catch(error => {
    store = undefined;
    throw error;
  });
  return store;
}

const app = createApp({getStore, sync: 'polling'});

export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/notenest') {
    const endpoint = url.searchParams.get('endpoint');
    const id = url.searchParams.get('id');
    if (endpoint === 'health') req.url = '/health';
    if (endpoint === 'notes') req.url = id ? '/notes/' + encodeURIComponent(id) : '/notes';
  }
  return app(req, res);
}
