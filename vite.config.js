import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const {PORT = '3000'} = loadEnv(mode, process.cwd(), 'PORT');
  const target = `http://127.0.0.1:${PORT}`;
  const proxy = {
    '/notes': target,
    '/health': target,
    '/socket.io': {target, ws: true},
  };
  return {server: {proxy}, preview: {proxy}};
});
