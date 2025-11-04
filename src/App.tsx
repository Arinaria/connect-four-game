import React, { useState, useCallback } from 'react';
import './App.css';

type Player = 1 | 2;
type CellValue = 0 | Player;

interface Position {
  row: number;
  col: number;
}

interface GameState {
  board: CellValue[][];
  currentPlayer: Player;
  gameOver: boolean;
  winner: Player | null;
  winningCells: Position[];
}

const ROWS = 6;
const COLS = 7;
const WINNING_LENGTH = 4;

const createEmptyBoard = (): CellValue[][] =>
  Array(ROWS).fill(null).map(() => Array(COLS).fill(0));

const initialState: GameState = {
  board: createEmptyBoard(),
  currentPlayer: 1,
  gameOver: false,
  winner: null,
  winningCells: []
};

const isValidCell = (row: number, col: number): boolean =>
  row >= 0 && row < ROWS && col >= 0 && col < COLS;

const checkWin = (board: CellValue[][], row: number, col: number): { win: boolean; cells: Position[] } => {
  const player = board[row][col];
  const directions = [
    [0, 1],   
    [1, 0],   
    [1, 1],   
    [1, -1]   
  ];

  for (const [dx, dy] of directions) {
    let cells: Position[] = [{ row, col }];

    for (let i = 1; i < WINNING_LENGTH; i++) {
      const newRow = row + dx * i;
      const newCol = col + dy * i;
      if (isValidCell(newRow, newCol) && board[newRow][newCol] === player) {
        cells.push({ row: newRow, col: newCol });
      } else break;
    }

    for (let i = 1; i < WINNING_LENGTH; i++) {
      const newRow = row - dx * i;
      const newCol = col - dy * i;
      if (isValidCell(newRow, newCol) && board[newRow][newCol] === player) {
        cells.push({ row: newRow, col: newCol });
      } else break;
    }

    if (cells.length >= WINNING_LENGTH) {
      return { win: true, cells: cells.slice(0, WINNING_LENGTH) };
    }
  }

  return { win: false, cells: [] };
};

const checkDraw = (board: CellValue[][]): boolean =>
  board[0].every(cell => cell !== 0);

const makeMove = (board: CellValue[][], col: number): number => {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === 0) return row;
  }
  return -1;
};

const Cell: React.FC<{
  value: CellValue;
  position: Position;
  isWinner: boolean;
}> = ({ value, position, isWinner }) => {
  const getCellClass = () => {
    let className = 'cell';
    if (value === 0) className += ' empty';
    if (value === 1) className += ' player1';
    if (value === 2) className += ' player2';
    if (isWinner) className += ' winner';
    return className;
  };

  return (
    <div
      className={getCellClass()}
      data-row={position.row}
      data-col={position.col}
    />
  );
};

const GameBoard: React.FC<{
  gameState: GameState;
  onColumnClick: (col: number) => void;
}> = ({ gameState, onColumnClick }) => {
  const isWinningCell = (row: number, col: number): boolean =>
    gameState.winningCells.some(cell => cell.row === row && cell.col === col);

  const handleColumnClick = (col: number) => {
    if (gameState.gameOver) return;
    onColumnClick(col);
  };

  return (
    <div className="game-board">
      <div className="board-container">
        <div className="columns-overlay">
          {Array(COLS).fill(null).map((_, col) => (
            <div
              key={`col-${col}`}
              className="column"
              onClick={() => handleColumnClick(col)}
            />
          ))}
        </div>
        <div className="board-grid">
          {gameState.board.map((row, rowIndex) => (
            <div key={rowIndex} className="board-row">
              {row.map((cell, colIndex) => (
                <Cell
                  key={`${rowIndex}-${colIndex}`}
                  value={cell}
                  position={{ row: rowIndex, col: colIndex }}
                  isWinner={isWinningCell(rowIndex, colIndex)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const GameInfo: React.FC<{ gameState: GameState }> = ({ gameState }) => {
  const getPlayerName = (player: number): string =>
    player === 1 ? 'Игрок 1 (Красные)' : 'Игрок 2 (Желтые)';

  return (
    <div className="game-info">
      <div className="current-player">
        Сейчас ходит: 
        <span className={`player-indicator player${gameState.currentPlayer}`}>
          {getPlayerName(gameState.currentPlayer)}
        </span>
      </div>
      
      {gameState.gameOver && (
        <div className="game-message">
          {gameState.winner ? (
            <span className="winner-message">
              🎉 Победил {getPlayerName(gameState.winner)}!
            </span>
          ) : (
            <span className="draw-message">🤝 Ничья!</span>
          )}
        </div>
      )}
    </div>
  );
};

function App() {
  const [gameState, setGameState] = useState<GameState>(initialState);

  const handleColumnClick = useCallback((col: number) => {
    if (gameState.gameOver) return;

    const targetRow = makeMove(gameState.board, col);
    if (targetRow === -1) return; 

    const newBoard = gameState.board.map(row => [...row]);
    newBoard[targetRow][col] = gameState.currentPlayer;

    const winResult = checkWin(newBoard, targetRow, col);

    if (winResult.win) {
      setGameState({
        board: newBoard,
        currentPlayer: gameState.currentPlayer,
        gameOver: true,
        winner: gameState.currentPlayer,
        winningCells: winResult.cells
      });
    } else if (checkDraw(newBoard)) {
      setGameState({
        board: newBoard,
        currentPlayer: gameState.currentPlayer,
        gameOver: true,
        winner: null,
        winningCells: []
      });
    } else {
      setGameState({
        board: newBoard,
        currentPlayer: gameState.currentPlayer === 1 ? 2 : 1,
        gameOver: false,
        winner: null,
        winningCells: []
      });
    }
  }, [gameState]);

  const resetGame = () => {
    setGameState(initialState);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Игра 4 в ряд</h1>
        <p>Классическая игра для двух игроков</p>
      </header>

      <main className="game-container">
        <GameInfo gameState={gameState} />
        <GameBoard gameState={gameState} onColumnClick={handleColumnClick} />
        
        <div className="controls">
          <button className="reset-button" onClick={resetGame}>
            🔄 Новая игра
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;