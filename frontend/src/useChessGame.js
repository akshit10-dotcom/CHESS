import { useState, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3001';

export function useChessGame() {
  const [chess] = useState(new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, waiting, playing
  const [playerColor, setPlayerColor] = useState(null); // 'w' or 'b'
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [turn, setTurn] = useState('w');

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('waitingForOpponent', () => {
      setStatus('waiting');
    });

    newSocket.on('gameStart', (data) => {
      setPlayerColor(data.color);
      setStatus('playing');
      setOpponentDisconnected(false);
      chess.reset();
      setFen(chess.fen());
      setTurn('w');
    });

    newSocket.on('opponentMove', (moveObj) => {
      try {
        chess.move(moveObj);
        setFen(chess.fen());
        setTurn(chess.turn());
      } catch (e) {
        console.error("Invalid move from opponent", e);
      }
    });

    newSocket.on('opponentDisconnected', () => {
      setOpponentDisconnected(true);
    });

    return () => newSocket.close();
  }, [chess]);

  const findMatch = () => {
    if (socket) {
      socket.emit('findMatch');
      setStatus('waiting');
    }
  };

  const makeMove = (sourceSquare, targetSquare, promotion = 'q') => {
    // Only allow move if playing and it's our turn
    if (status !== 'playing' || turn !== playerColor) return false;

    try {
      const move = chess.move({
        from: sourceSquare,
        to: targetSquare,
        promotion,
      });

      if (move) {
        setFen(chess.fen());
        setTurn(chess.turn());
        socket.emit('move', { move });
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  };

  const getValidMoves = (square) => {
    if (turn !== playerColor) return [];
    try {
      const moves = chess.moves({ square, verbose: true });
      return moves.map(m => m.to);
    } catch (e) {
      return [];
    }
  };

  return {
    fen,
    turn,
    playerColor,
    status,
    opponentDisconnected,
    findMatch,
    makeMove,
    getValidMoves,
    board: chess.board(),
    history: chess.history({ verbose: true }),
    isGameOver: chess.isGameOver(),
    isCheckmate: chess.isCheckmate(),
    isDraw: chess.isDraw(),
    inCheck: chess.inCheck()
  };
}
