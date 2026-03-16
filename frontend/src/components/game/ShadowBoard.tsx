import type { CSSProperties } from 'react';
import type { IOpponentBoard, CellValue } from '../../types';
import './ShadowBoard.css';

interface ShadowBoardProps {
  opponent: IOpponentBoard;
}

function getCellStyle(cell: CellValue): CSSProperties | undefined {
  if (!cell || cell === 0) return undefined;
  if (cell === 'penalty') return { backgroundColor: '#555', borderColor: '#777' };
  return {
    backgroundColor: cell as string,
    borderColor: 'rgba(255,255,255,0.3)',
    boxShadow: `0 0 3px ${cell as string}80`,
  };
}

const ShadowBoard = ({ opponent }: ShadowBoardProps) => {
  const isDead = !opponent.isAlive;

  return (
    <div className={`shadow-board${isDead ? ' shadow-board--dead' : ''}`}>
      {/* Player name header */}
      <div className="shadow-board__nameplate">
        <span className={`shadow-board__status-dot${isDead ? ' shadow-board__status-dot--dead' : ''}`} />
        <span className="shadow-board__username" title={opponent.playerName}>
          {opponent.playerName}
        </span>
        {isDead && <span className="shadow-board__skull">💀</span>}
      </div>

      {/* Tetris grid */}
      <div className="shadow-board__grid">
        {opponent.board.map((row, rowIdx) => (
          <div key={rowIdx} className="shadow-board__row">
            {row.map((cell, colIdx) => (
              <div
                key={colIdx}
                className={`shadow-board__cell${cell ? ' shadow-board__cell--filled' : ''}`}
                style={getCellStyle(cell)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShadowBoard;
