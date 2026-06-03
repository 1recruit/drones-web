const express = require('express');
const path = require('path');
const db = require('./db');
const apiRouter = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// API
app.use('/api/drones', apiRouter);

// SPA fallback
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start
db.seedIfEmpty();
app.listen(PORT, () => {
  console.log(`
  ┌──────────────────────────────────────┐
  │  🛸 无人机控制中心已启动             │
  │  地址: http://localhost:${PORT}      │
  │  API:  http://localhost:${PORT}/api  │
  └──────────────────────────────────────┘
  `);
});
