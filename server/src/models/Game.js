import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    color: { type: String, enum: ['red', 'green', 'yellow', 'blue'], required: true },
    name: { type: String, required: true, maxlength: 14 },
    isBot: { type: Boolean, default: false },
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    players: { type: [playerSchema], required: true },
    ranking: { type: [String], required: true }, // colours in finishing order
  },
  { timestamps: true }
);

export default mongoose.model('Game', gameSchema);
