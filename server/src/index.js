// Ludo Lafda API — Express + MongoDB.
// Today: health check + saving finished games. Next: Socket.io rooms for online play.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import Game from './models/Game.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// Game routes need the database; answer fast instead of hanging if it's down.
const needDb = (req, res, next) =>
  mongoose.connection.readyState === 1 ? next() : res.status(503).json({ error: 'Database not connected' });

app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'not connected' });
});

// Save a finished game (players + finishing order).
app.post('/api/games', needDb, async (req, res) => {
  try {
    const { players, ranking } = req.body;
    if (!Array.isArray(players) || !Array.isArray(ranking)) {
      return res.status(400).json({ error: 'players and ranking are required' });
    }
    const game = await Game.create({ players, ranking });
    res.status(201).json(game);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Latest finished games.
app.get('/api/games', needDb, async (req, res) => {
  try {
    const games = await Game.find().sort({ createdAt: -1 }).limit(20);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB connected');
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
    }
  } else {
    console.warn('MONGODB_URI not set — running without a database');
  }
  app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
}

start();
