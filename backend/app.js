const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./database/connection');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });
app.set('io', io);

const allowedOrigin = process.env.FRONTEND_URL || true;
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: allowedOrigin, credentials: true, methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

connectDB();

const authRoutes = require('./routes/auth/authRoutes');
const productRoutes = require('./routes/admin/product/productRoutes');
const profileRoutes = require('./routes/user/myProfile/profileRoutes');
const globalRoutes = require('./routes/global/globalRoutes');
const cartRoutes = require('./routes/user/myProfile/cart/cartRoutes');
const orderUserRoutes = require('./routes/user/myProfile/order/orderRoutes');
const reviewRoutes = require('./routes/user/myProfile/review/reviewRoutes');
const emergencyRoutes = require('./routes/emergency/emergencyRoutes');
const operationsRoutes = require('./routes/operations/operationsRoutes');
const intelligenceRoutes = require('./routes/intelligence/intelligenceRoutes');
const adminRoutes = require('./routes/admin/adminRoutes');

app.use('/api/admin/product', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', profileRoutes);
app.use('/api/globals', globalRoutes);
app.use('/api/user/cart', cartRoutes);
app.use('/api/user', orderUserRoutes);
app.use('/api/user/review', reviewRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/operations', operationsRoutes);
app.use('/api/intelligence', intelligenceRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FloodConnect', timestamp: new Date().toISOString() }));
app.get('/', (req, res) => res.send('FloodConnect API is running'));

io.on('connection', socket => {
  socket.on('chat:join', roomId => socket.join(`chat:${roomId}`));
  socket.on('chat:leave', roomId => socket.leave(`chat:${roomId}`));
  socket.on('chat:message', (payload, acknowledgement) => {
    const roomId = String(payload.roomId || 'community');
    io.to(`chat:${roomId}`).emit('chat:message', payload);
    if (typeof acknowledgement === 'function') acknowledgement({ delivered: true, messageId: payload.messageId });
  });
  socket.on('location:share', payload => io.emit('rescue-location:update', payload));
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Internal server error' });
});

const port = Number(process.env.PORT) || 3000;
if (require.main === module) {
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Stop the existing backend or set PORT to another port.`);
      process.exitCode = 1;
      return;
    }
    throw error;
  });
  server.listen(port, '0.0.0.0', () => console.log(`FloodConnect server running on port ${port}`));
}

module.exports = { app, server, io };