import React, { useState } from 'react';
import './ChessBoard.css';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const PIECE_SYMBOLS = {
  p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚',
  P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔'
};

export default function ChessBoard({ board, playerColor, turn, makeMove, getValidMoves }) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);

  const isFlipped = playerColor === 'b';
  const displayRanks = isFlipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = isFlipped ? [...FILES].reverse() : FILES;

  const handleSquareClick = (square, piece) => {
    if (turn !== playerColor) return;

    if (selectedSquare) {
      if (validMoves.includes(square)) {
        const success = makeMove(selectedSquare, square);
        if (success) {
          setSelectedSquare(null);
          setValidMoves([]);
          return;
        }
      }
      
      if (piece && piece.color === playerColor) {
        setSelectedSquare(square);
        setValidMoves(getValidMoves(square));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    } else {
      if (piece && piece.color === playerColor) {
        setSelectedSquare(square);
        setValidMoves(getValidMoves(square));
      }
    }
  };

  return (
    <div className="board-container">
      <div className="chess-board">
        {displayRanks.map((rank, rIndex) => (
          displayFiles.map((file, fIndex) => {
            const square = `${file}${rank}`;
            const boardRankIndex = 8 - parseInt(rank);
            const boardFileIndex = file.charCodeAt(0) - 97;
            const piece = board[boardRankIndex][boardFileIndex];

            const isDark = (rIndex + fIndex) % 2 === 1;
            const isSelected = selectedSquare === square;
            const isValidMove = validMoves.includes(square);

            let squareClasses = `square ${isDark ? 'dark' : 'light'}`;
            if (isSelected) squareClasses += ' selected';
            if (isValidMove) squareClasses += ' valid-move';
            if (isValidMove && piece) squareClasses += ' capture-move';

            // Coordinates logic
            const showRank = file === (isFlipped ? 'h' : 'a');
            const showFile = rank === (isFlipped ? '8' : '1');

            return (
              <div 
                key={square} 
                className={squareClasses}
                onClick={() => handleSquareClick(square, piece)}
              >
                {showRank && <div className="coord-rank">{rank}</div>}
                {showFile && <div className="coord-file">{file}</div>}
                
                {isValidMove && !piece && <div className="move-dot" />}
                {piece && (
                  <div className={`piece ${piece.color}`}>
                    {piece.color === 'w' ? PIECE_SYMBOLS[piece.type.toUpperCase()] : PIECE_SYMBOLS[piece.type]}
                  </div>
                )}
              </div>
            );
          })
        ))}
      </div>
    </div>
  );
}
