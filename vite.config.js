import {defineConfig} from 'vite';
export default defineConfig({server:{proxy:{'/notes':'http://localhost:3000','/health':'http://localhost:3000','/socket.io':{target:'http://localhost:3000',ws:true}}}});
