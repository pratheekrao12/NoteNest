import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {createApp} from './app.js';
import {createStore} from './store.js';
import {workspaceValid} from './model.js';

const db = await createStore(process.env.DATABASE_URL);
const app = createApp({
  getStore: () => db,
  notify: workspace => io.to(workspace).emit('notes:changed'),
  serveFrontend: true,
});
const server = createServer(app);
const io = new Server(server);

io.use((socket, next) => workspaceValid(socket.handshake.auth.workspace)
  ? next()
  : next(Error('Invalid workspace')));
io.on('connection', socket => socket.join(socket.handshake.auth.workspace));

server.listen(Number(process.env.PORT || 3000), process.env.HOST || '0.0.0.0', () => {
  console.log('NoteNest listening');
});
