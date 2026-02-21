require('dotenv').config();
const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');

const expertsRouter = require('./routes/experts');
const bookingsRouter = require('./routes/bookings');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

app.get('/', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.type('html').send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expert Booking API</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 4rem auto; padding: 0 1.5rem; text-align: center; }
    a { color: #2563eb; }
    footer { margin-top: 3rem; color: #64748b; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>Expert Booking API</h1>
  <p><a href="${baseUrl}/api-docs">API docs</a> (OpenAPI spec)</p>
  <footer>Made with love by Manya Shukla 2026</footer>
</body>
</html>
  `);
});

app.get('/api-docs/spec', (req, res) => {
  res.type('application/yaml').sendFile(path.join(__dirname, 'swagger.yaml'));
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(null, { swaggerOptions: { url: '/api-docs/spec' } }));

app.use('/api/experts', expertsRouter);
app.use('/api/bookings', bookingsRouter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

io.on('connection', (socket) => {
  socket.on('joinExpert', (expertId) => {
    if (expertId) socket.join(`expert-${expertId}`);
  });
  socket.on('leaveExpert', (expertId) => {
    if (expertId) socket.leave(`expert-${expertId}`);
  });
});

const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expert-booking';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`MongoDB connected`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
