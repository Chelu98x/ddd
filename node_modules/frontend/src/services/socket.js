import { io } from 'socket.io-client';

const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');
export const socket = io(socketUrl, { autoConnect: true, transports: ['websocket','polling'] });
