import express from 'express';
import {resolve} from 'node:path';
import {validateNote, makeNote, workspaceValid} from './model.js';

export function createApp({getStore, notify = () => {}, sync = 'socket', serveFrontend = false}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({limit: '128kb'}));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });

  app.get('/health', (req, res) => {
    res.set('Cache-Control', 'no-store').json({status: 'ok', sync});
  });

  app.use('/notes', (req, res, next) => {
    const workspace = req.get('x-workspace');
    if (!workspaceValid(workspace)) {
      return res.status(400).json({error: 'A valid workspace key is required.'});
    }
    req.workspace = workspace;
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/notes', async (req, res) => {
    const db = await getStore();
    res.json(await db.list(req.workspace));
  });

  app.post('/notes', async (req, res) => {
    let note;
    try {
      note = makeNote(req.body);
    } catch (error) {
      return res.status(400).json({error: error.message});
    }
    const db = await getStore();
    const saved = await db.add(req.workspace, note);
    notify(req.workspace);
    res.status(201).json(saved);
  });

  app.put('/notes/:id', async (req, res) => {
    let values;
    try {
      values = validateNote(req.body);
    } catch (error) {
      return res.status(400).json({error: error.message});
    }
    const db = await getStore();
    const saved = await db.update(req.workspace, req.params.id, values);
    if (!saved) return res.status(404).json({error: 'Note not found.'});
    notify(req.workspace);
    res.json(saved);
  });

  app.delete('/notes/:id', async (req, res) => {
    const db = await getStore();
    if (!await db.remove(req.workspace, req.params.id)) {
      return res.status(404).json({error: 'Note not found.'});
    }
    notify(req.workspace);
    res.status(204).end();
  });
  app.use('/notes', (req, res) => res.status(404).json({error: 'Unknown notes endpoint.'}));

  if (serveFrontend) {
    app.use(express.static(resolve('dist')));
    app.get('/', (req, res) => res.sendFile(resolve('dist/index.html')));
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 503) return res.status(503).json({error: error.message});
    if (error.type === 'entity.parse.failed') return res.status(400).json({error: 'Invalid JSON.'});
    if (error.status === 413) return res.status(413).json({error: 'Request too large.'});
    console.error(error);
    res.status(500).json({error: 'Something went wrong. Please try again.'});
  });
  return app;
}
