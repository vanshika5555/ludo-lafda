# Ludo Lafda 🎲

Classic Ludo for 2–4 players: play friends on one device or take on computer players. Built with the MERN stack, with online rooms and an Android/iOS app on the way.

**Play it live:** _coming soon_

<p align="center">
  <img src="screenshots/game.png" alt="A four-player game in progress" width="680">
</p>

## Features
- 2, 3 or 4 players; every seat can be a human or a computer player
- Full rules: a 6 to leave the yard, bonus rolls for a 6, a capture or reaching home, three 6s in a row loses the turn, safe stars and start squares, exact roll to finish
- Tokens walk square by square; shared squares fan the tokens out so all stay visible
- Computer players weigh captures, safety and progress when choosing a move
- Finished games are saved to MongoDB through the Express API

## Tech
| Part | Stack |
| --- | --- |
| Client | React 18 + Vite, plain CSS |
| Server | Node + Express |
| Database | MongoDB (Mongoose) |

The game rules (`client/src/game/rules.js`) are pure JavaScript with no React, so the server can run the same code when online rooms arrive.

## Run locally
```bash
# 1. API (optional; the game works without it)
cd server
cp .env.example .env      # add your MongoDB URI
npm install
npm run dev               # http://localhost:5000

# 2. Client
cd client
npm install
npm run dev               # http://localhost:5173
```

## Project structure
```
client/
  src/game/board.js      board geometry: track, home columns, safe squares
  src/game/rules.js      roll, move, capture, turns, ranking
  src/game/ai.js         computer player
  src/components/        Board, Dice, Setup
  src/App.jsx            game loop, animation, side panel
server/
  src/index.js           Express API (health, save/list games)
  src/models/Game.js     Mongoose model
```

## API
| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| POST | `/api/games` | Save a finished game `{ players, ranking }` |
| GET | `/api/games` | Latest 20 finished games |

## Roadmap
- [x] Local game: humans and computer players on one device
- [ ] Online rooms with Socket.io (room code, live moves)
- [ ] Accounts and match history
- [ ] Android / iOS app with Capacitor

---
Developed by [Vanshika Malik](https://github.com/vanshika5555)
