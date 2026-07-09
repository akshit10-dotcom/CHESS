const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins for dev
    methods: ["GET", "POST"]
  }
});

let waitingPlayer = null;

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('findMatch', () => {
    if (waitingPlayer && waitingPlayer.id !== socket.id) {
      // Match found
      const room = `room_${waitingPlayer.id}_${socket.id}`;
      socket.join(room);
      waitingPlayer.join(room);

      // Randomly assign colors
      const isWhite = Math.random() > 0.5;
      
      socket.emit('gameStart', { color: isWhite ? 'w' : 'b', room });
      waitingPlayer.emit('gameStart', { color: isWhite ? 'b' : 'w', room });

      // Save room info to sockets
      socket.gameRoom = room;
      waitingPlayer.gameRoom = room;

      console.log(`Match created: ${room}`);
      waitingPlayer = null;
    } else {
      // Add to waiting pool
      waitingPlayer = socket;
      socket.emit('waitingForOpponent');
      console.log('User waiting:', socket.id);
    }
  });

  socket.on('move', (data) => {
    // data: { room: string, move: object }
    if (socket.gameRoom) {
      socket.to(socket.gameRoom).emit('opponentMove', data.move);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (waitingPlayer === socket) {
      waitingPlayer = null;
    }
    if (socket.gameRoom) {
      socket.to(socket.gameRoom).emit('opponentDisconnected');
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
