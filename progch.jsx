import React, { useState, useEffect } from 'react';
import { Crown, RotateCcw, Users, Bot, Puzzle, ChevronLeft } from 'lucide-react';

const ChessGame = () => {
  const [gameMode, setGameMode] = useState('menu'); // menu, vsAI, vs2Player, puzzle
  const [board, setBoard] = useState([]);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState('white');
  const [validMoves, setValidMoves] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [capturedPieces, setCapturedPieces] = useState({ white: [], black: [] });
  const [moveCount, setMoveCount] = useState(0);
  const [currentPuzzle, setCurrentPuzzle] = useState(0);

  const pieces = {
    king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙',
    King: '♚', Queen: '♛', Rook: '♜', Bishop: '♝', Knight: '♞', Pawn: '♟'
  };

  // Chess puzzles - mate in 3
  const puzzles = [
    {
      name: "Scholar's Mate Setup",
      description: "White to move - Checkmate in 3 moves",
      position: [
        ['Rook', 'Knight', 'Bishop', 'Queen', 'King', null, null, 'Rook'],
        ['Pawn', 'Pawn', 'Pawn', 'Pawn', null, 'Pawn', 'Pawn', 'Pawn'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, 'Pawn', null, null, null],
        [null, null, 'bishop', null, 'pawn', null, null, null],
        [null, null, null, null, null, 'knight', null, null],
        ['pawn', 'pawn', 'pawn', 'pawn', null, 'pawn', 'pawn', 'pawn'],
        ['rook', 'knight', 'bishop', 'queen', 'king', null, null, 'rook']
      ],
      solution: "Qf7+ (if Qxf7, then no mate, so King moves), then continue attacking",
      maxMoves: 6
    },
    {
      name: "Back Rank Mate",
      description: "White to move - Checkmate in 2 moves",
      position: [
        [null, null, null, null, null, 'Rook', 'King', null],
        ['Pawn', 'Pawn', null, null, null, 'Pawn', 'Pawn', 'Pawn'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['pawn', 'pawn', null, null, null, 'pawn', 'pawn', 'pawn'],
        [null, null, null, null, 'rook', null, 'king', null]
      ],
      solution: "Rook to e8+, then Re1#",
      maxMoves: 4
    },
    {
      name: "Queen & Rook Mate",
      description: "White to move - Checkmate in 3 moves",
      position: [
        [null, null, null, null, 'King', null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, 'queen', null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['rook', null, null, null, 'king', null, null, null]
      ],
      solution: "Qd8+, Ka7, Qb8+, Ka6, Ra1#",
      maxMoves: 6
    }
  ];

  useEffect(() => {
    if (gameMode === 'puzzle') {
      loadPuzzle(currentPuzzle);
    }
  }, [gameMode, currentPuzzle]);

  const initializeBoard = () => {
    const newBoard = Array(8).fill(null).map(() => Array(8).fill(null));
    
    newBoard[0] = ['Rook', 'Knight', 'Bishop', 'Queen', 'King', 'Bishop', 'Knight', 'Rook'];
    newBoard[1] = Array(8).fill('Pawn');
    newBoard[6] = Array(8).fill('pawn');
    newBoard[7] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
    
    setBoard(newBoard);
    setCurrentPlayer('white');
    setGameOver(false);
    setWinner(null);
    setSelectedSquare(null);
    setValidMoves([]);
    setCapturedPieces({ white: [], black: [] });
    setMoveCount(0);
  };

  const loadPuzzle = (index) => {
    const puzzle = puzzles[index];
    setBoard(puzzle.position);
    setCurrentPlayer('white');
    setGameOver(false);
    setWinner(null);
    setSelectedSquare(null);
    setValidMoves([]);
    setCapturedPieces({ white: [], black: [] });
    setMoveCount(0);
  };

  const startGame = (mode) => {
    setGameMode(mode);
    initializeBoard();
  };

  const getPieceColor = (piece) => {
    if (!piece) return null;
    return piece === piece.toLowerCase() ? 'white' : 'black';
  };

  const isValidMove = (fromRow, fromCol, toRow, toCol, piece) => {
    const pieceColor = getPieceColor(piece);
    const targetPiece = board[toRow][toCol];
    
    if (targetPiece && getPieceColor(targetPiece) === pieceColor) return false;
    
    const pieceType = piece.toLowerCase();
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    switch (pieceType) {
      case 'pawn':
        const direction = pieceColor === 'white' ? -1 : 1;
        const startRow = pieceColor === 'white' ? 6 : 1;
        
        if (colDiff === 0 && !targetPiece) {
          if (rowDiff === direction) return true;
          if (fromRow === startRow && rowDiff === 2 * direction && !board[fromRow + direction][fromCol]) return true;
        }
        
        if (Math.abs(colDiff) === 1 && rowDiff === direction && targetPiece) return true;
        return false;
        
      case 'rook':
        if (rowDiff === 0 || colDiff === 0) {
          return isPathClear(fromRow, fromCol, toRow, toCol);
        }
        return false;
        
      case 'knight':
        return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) ||
               (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
        
      case 'bishop':
        if (Math.abs(rowDiff) === Math.abs(colDiff)) {
          return isPathClear(fromRow, fromCol, toRow, toCol);
        }
        return false;
        
      case 'queen':
        if (rowDiff === 0 || colDiff === 0 || Math.abs(rowDiff) === Math.abs(colDiff)) {
          return isPathClear(fromRow, fromCol, toRow, toCol);
        }
        return false;
        
      case 'king':
        return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
        
      default:
        return false;
    }
  };

  const isPathClear = (fromRow, fromCol, toRow, toCol) => {
    const rowStep = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
    const colStep = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;
    
    let currentRow = fromRow + rowStep;
    let currentCol = fromCol + colStep;
    
    while (currentRow !== toRow || currentCol !== toCol) {
      if (board[currentRow][currentCol]) return false;
      currentRow += rowStep;
      currentCol += colStep;
    }
    
    return true;
  };

  const getValidMoves = (row, col) => {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (isValidMove(row, col, r, c, board[row][col])) {
          moves.push([r, c]);
        }
      }
    }
    return moves;
  };

  const isKingInCheck = (color, testBoard = board) => {
    let kingPos = null;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = testBoard[r][c];
        if (piece && piece.toLowerCase() === 'king' && getPieceColor(piece) === color) {
          kingPos = [r, c];
          break;
        }
      }
      if (kingPos) break;
    }
    
    if (!kingPos) return false;
    
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = testBoard[r][c];
        if (piece && getPieceColor(piece) !== color) {
          if (isValidMove(r, c, kingPos[0], kingPos[1], piece)) {
            return true;
          }
        }
      }
    }
    
    return false;
  };

  const makeAIMove = () => {
    const blackPieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && getPieceColor(board[r][c]) === 'black') {
          blackPieces.push([r, c]);
        }
      }
    }
    
    let bestMove = null;
    let bestScore = -Infinity;
    
    for (const [r, c] of blackPieces) {
      const moves = getValidMoves(r, c);
      for (const [tr, tc] of moves) {
        const newBoard = board.map(row => [...row]);
        const capturedPiece = newBoard[tr][tc];
        newBoard[tr][tc] = newBoard[r][c];
        newBoard[r][c] = null;
        
        if (!isKingInCheck('black', newBoard)) {
          let score = Math.random() * 10;
          
          if (capturedPiece) {
            const pieceValues = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 100 };
            score += pieceValues[capturedPiece.toLowerCase()] * 10;
          }
          
          if (isKingInCheck('white', newBoard)) {
            score += 50;
          }
          
          if (score > bestScore) {
            bestScore = score;
            bestMove = { from: [r, c], to: [tr, tc] };
          }
        }
      }
    }
    
    if (bestMove) {
      movePiece(bestMove.from[0], bestMove.from[1], bestMove.to[0], bestMove.to[1]);
    }
  };

  const movePiece = (fromRow, fromCol, toRow, toCol) => {
    const newBoard = board.map(row => [...row]);
    const piece = newBoard[fromRow][fromCol];
    const capturedPiece = newBoard[toRow][toCol];
    
    if (capturedPiece) {
      const color = getPieceColor(capturedPiece);
      setCapturedPieces(prev => ({
        ...prev,
        [color]: [...prev[color], capturedPiece]
      }));
    }
    
    newBoard[toRow][toCol] = piece;
    newBoard[fromRow][fromCol] = null;
    
    setBoard(newBoard);
    setSelectedSquare(null);
    setValidMoves([]);
    setMoveCount(prev => prev + 1);
    
    const nextPlayer = currentPlayer === 'white' ? 'black' : 'white';
    
    if (isKingInCheck(nextPlayer, newBoard)) {
      const hasValidMoves = checkForValidMoves(nextPlayer, newBoard);
      if (!hasValidMoves) {
        setGameOver(true);
        setWinner(currentPlayer);
        return;
      }
    }
    
    setCurrentPlayer(nextPlayer);
    
    if (gameMode === 'puzzle' && moveCount + 1 >= puzzles[currentPuzzle].maxMoves) {
      if (isKingInCheck(nextPlayer, newBoard)) {
        setGameOver(true);
        setWinner('white');
      } else {
        alert('Puzzle failed! Try again.');
        loadPuzzle(currentPuzzle);
      }
    }
    
    if (gameMode === 'vsAI' && nextPlayer === 'black') {
      setTimeout(() => makeAIMove(), 500);
    }
  };

  const checkForValidMoves = (color, testBoard) => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = testBoard[r][c];
        if (piece && getPieceColor(piece) === color) {
          for (let tr = 0; tr < 8; tr++) {
            for (let tc = 0; tc < 8; tc++) {
              if (isValidMove(r, c, tr, tc, piece)) {
                const newBoard = testBoard.map(row => [...row]);
                newBoard[tr][tc] = newBoard[r][c];
                newBoard[r][c] = null;
                if (!isKingInCheck(color, newBoard)) {
                  return true;
                }
              }
            }
          }
        }
      }
    }
    return false;
  };

  const handleSquareClick = (row, col) => {
    if (gameOver) return;
    if (gameMode === 'vsAI' && currentPlayer === 'black') return;
    
    const piece = board[row][col];
    
    if (selectedSquare) {
      const [selectedRow, selectedCol] = selectedSquare;
      const isValid = validMoves.some(([r, c]) => r === row && c === col);
      
      if (isValid) {
        const newBoard = board.map(row => [...row]);
        newBoard[row][col] = newBoard[selectedRow][selectedCol];
        newBoard[selectedRow][selectedCol] = null;
        
        if (!isKingInCheck(currentPlayer, newBoard)) {
          movePiece(selectedRow, selectedCol, row, col);
        } else {
          alert('Invalid move! Your king would be in check.');
          setSelectedSquare(null);
          setValidMoves([]);
        }
      } else if (piece && getPieceColor(piece) === currentPlayer) {
        setSelectedSquare([row, col]);
        setValidMoves(getValidMoves(row, col));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    } else if (piece && getPieceColor(piece) === currentPlayer) {
      setSelectedSquare([row, col]);
      setValidMoves(getValidMoves(row, col));
    }
  };

  if (gameMode === 'menu') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-800 to-slate-900">
        <div className="bg-slate-700 rounded-xl shadow-2xl p-8 w-96">
          <div className="text-center mb-8">
            <Crown className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
            <h1 className="text-4xl font-bold text-white mb-2">Chess</h1>
            <p className="text-slate-300">Choose your game mode</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => startGame('vsAI')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition"
            >
              <Bot className="w-6 h-6" />
              Play vs AI
            </button>
            
            <button
              onClick={() => startGame('vs2Player')}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition"
            >
              <Users className="w-6 h-6" />
              Play vs Friend
            </button>
            
            <button
              onClick={() => setGameMode('puzzle')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition"
            >
              <Puzzle className="w-6 h-6" />
              Puzzle Challenges
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 p-4">
      <div className="bg-slate-700 rounded-xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setGameMode('menu')}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition"
          >
            <ChevronLeft className="w-5 h-5" />
            Menu
          </button>
          
          {gameMode === 'puzzle' && (
            <div className="text-center flex-1">
              <h3 className="text-white font-bold">{puzzles[currentPuzzle].name}</h3>
              <p className="text-slate-300 text-sm">{puzzles[currentPuzzle].description}</p>
            </div>
          )}
          
          <div className="flex gap-2">
            <button
              onClick={() => gameMode === 'puzzle' ? loadPuzzle(currentPuzzle) : initializeBoard()}
              className="bg-slate-600 hover:bg-slate-500 text-white p-2 rounded-lg transition"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex flex-col gap-4">
            <div className="bg-slate-800 p-3 rounded-lg">
              <div className="text-slate-300 text-sm mb-2">Captured by White</div>
              <div className="flex flex-wrap gap-1">
                {capturedPieces.black.map((piece, i) => (
                  <span key={i} className="text-2xl">{pieces[piece]}</span>
                ))}
              </div>
            </div>
            
            <div className="bg-slate-800 p-3 rounded-lg">
              <div className="text-slate-300 text-sm mb-2">Captured by Black</div>
              <div className="flex flex-wrap gap-1">
                {capturedPieces.white.map((piece, i) => (
                  <span key={i} className="text-2xl">{pieces[piece]}</span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-3 text-center">
              <span className="text-white font-bold text-lg">
                {gameOver ? `${winner === 'white' ? 'White' : 'Black'} Wins!` : `${currentPlayer === 'white' ? 'White' : 'Black'}'s Turn`}
              </span>
            </div>
            
            <div className="inline-block border-4 border-slate-900 rounded-lg overflow-hidden">
              {board.map((row, rowIndex) => (
                <div key={rowIndex} className="flex">
                  {row.map((piece, colIndex) => {
                    const isLight = (rowIndex + colIndex) % 2 === 0;
                    const isSelected = selectedSquare && selectedSquare[0] === rowIndex && selectedSquare[1] === colIndex;
                    const isValidMove = validMoves.some(([r, c]) => r === rowIndex && c === colIndex);
                    
                    return (
                      <div
                        key={colIndex}
                        onClick={() => handleSquareClick(rowIndex, colIndex)}
                        className={`w-16 h-16 flex items-center justify-center cursor-pointer text-5xl transition ${
                          isLight ? 'bg-amber-100' : 'bg-amber-700'
                        } ${isSelected ? 'ring-4 ring-blue-500' : ''} ${
                          isValidMove ? 'ring-4 ring-green-400' : ''
                        } hover:brightness-110`}
                      >
                        {piece && pieces[piece]}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {gameMode === 'puzzle' && (
            <div className="bg-slate-800 p-4 rounded-lg w-64">
              <h4 className="text-white font-bold mb-2">Puzzle Info</h4>
              <p className="text-slate-300 text-sm mb-3">Moves: {moveCount} / {puzzles[currentPuzzle].maxMoves}</p>
              <p className="text-slate-400 text-xs mb-4">Hint: {puzzles[currentPuzzle].solution}</p>
              
              <div className="space-y-2">
                {puzzles.map((puzzle, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentPuzzle(index);
                      loadPuzzle(index);
                    }}
                    className={`w-full text-left px-3 py-2 rounded transition ${
                      currentPuzzle === index
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    Puzzle {index + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChessGame;