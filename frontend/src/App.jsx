import React, { useEffect, useRef } from 'react';
import { useChessGame } from './useChessGame';
import ChessBoard from './components/ChessBoard';
import { Play, Loader2, Flag } from 'lucide-react';
import './App.css';

function App() {
  const {
    status,
    playerColor,
    turn,
    board,
    history,
    makeMove,
    getValidMoves,
    findMatch,
    opponentDisconnected,
    isGameOver,
    isCheckmate,
    isDraw,
    inCheck
  } = useChessGame();

  const historyEndRef = useRef(null);

  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  const opponentColor = playerColor === 'w' ? 'b' : 'w';

  // Format history into pairs: [[whiteMove, blackMove], ...]
  const historyPairs = [];
  for (let i = 0; i < history.length; i += 2) {
    historyPairs.push([history[i], history[i + 1]]);
  }

  const renderLobby = () => (
    <div className="lobby-container">
      <div className="panel lobby-panel">
        <h1 className="title">Play Chess Online</h1>
        <p className="subtitle">Play with someone at your level</p>
        
        {status === 'idle' ? (
          <button className="btn btn-large btn-play" onClick={findMatch}>
            <Play size={32} fill="currentColor" />
            Play
          </button>
        ) : (
          <button className="btn btn-large btn-play" disabled>
            <Loader2 size={32} className="spin" />
            Connecting...
          </button>
        )}
      </div>
    </div>
  );

  const PlayerBanner = ({ isOpponent }) => {
    const isActive = isOpponent ? turn === opponentColor : turn === playerColor;
    const name = isOpponent ? "Opponent" : "You";
    
    return (
      <div className={`player-banner ${isActive ? 'active' : ''}`}>
        <div className="avatar-placeholder">
           <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
             <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
           </svg>
        </div>
        <div className="player-info">
          <span className="player-name">{name}</span>
        </div>
        {/* We can add captured pieces here later */}
      </div>
    );
  };

  const renderGame = () => {
    let statusMessage = '';
    if (opponentDisconnected) {
      statusMessage = 'Opponent disconnected. You win!';
    } else if (isCheckmate) {
      statusMessage = `Checkmate! ${turn === 'w' ? 'Black' : 'White'} wins!`;
    } else if (isDraw) {
      statusMessage = 'Game Drawn.';
    }

    return (
      <div className="game-layout">
        
        <div className="board-section">
          <PlayerBanner isOpponent={true} />
          <div className="board-wrapper">
            <ChessBoard 
              board={board}
              playerColor={playerColor}
              turn={turn}
              makeMove={makeMove}
              getValidMoves={getValidMoves}
            />
          </div>
          <PlayerBanner isOpponent={false} />
        </div>

        <div className="sidebar-section panel">
          <div className="sidebar-header">
            <div className="tab active">Move History</div>
          </div>
          
          <div className="move-history-container">
            {historyPairs.length === 0 && (
              <div className="history-empty">Game started. Make your move!</div>
            )}
            <div className="move-list">
              {historyPairs.map((pair, idx) => (
                <div key={idx} className="move-row">
                  <div className="move-number">{idx + 1}.</div>
                  <div className="move-san">{pair[0].san}</div>
                  <div className="move-san">{pair[1] ? pair[1].san : ''}</div>
                </div>
              ))}
              <div ref={historyEndRef} />
            </div>
          </div>

          <div className="sidebar-footer">
            {statusMessage && (
              <div className="game-status-alert">
                {statusMessage}
              </div>
            )}
            <div className="controls">
               <button className="btn btn-secondary btn-full" onClick={() => window.location.reload()}>
                 <Flag size={20} />
                 {isGameOver || opponentDisconnected ? 'New Game' : 'Resign'}
               </button>
            </div>
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="app-container">
      {status === 'playing' ? renderGame() : renderLobby()}
    </div>
  );
}

export default App;
