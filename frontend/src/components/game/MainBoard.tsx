import { useAppSelector } from '../../store/hooks';
import { mergePiece } from '../../gameLogic/board';
import Cell from './Cell';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../types/constants';
import type { BoardGrid, CellValue } from '../../types';

const MainBoard = () => {
  const { gameBoard, currentPiece, ghostPosition } = useAppSelector(s => s.game);

  // Build display board: merge current piece + ghost
  let displayBoard: BoardGrid = gameBoard.map(row => [...row]) as BoardGrid;

  // Apply ghost piece
  if (currentPiece && ghostPosition) {
    const ghostPiece = { ...currentPiece, position: ghostPosition };
    ghostPiece.shape.forEach((row, dy) => {
      row.forEach((cell, dx) => {
        if (cell !== 0) {
          const y = ghostPosition.y + dy;
          const x = ghostPosition.x + dx;
          if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
            if (displayBoard[y][x] === 0) {
              displayBoard[y][x] = `ghost:${currentPiece.color}` as CellValue;
            }
          }
        }
      });
    });
  }

  // Merge current piece
  if (currentPiece) {
    displayBoard = mergePiece(displayBoard, currentPiece);
  }

  return (
    <div className="main-board">
      {displayBoard.map((row, y) =>
        row.map((cell, x) => {
          const isGhost = typeof cell === 'string' && cell.startsWith('ghost:');
          const cellValue: CellValue = isGhost ? (cell as string).split(':')[1] : cell;
          return <Cell key={`${y}-${x}`} value={cellValue} isGhost={isGhost} />;
        })
      )}
    </div>
  );
};

export default MainBoard;
