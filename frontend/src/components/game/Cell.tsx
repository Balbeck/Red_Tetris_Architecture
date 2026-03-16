import type { CellValue } from '../../types';
import { TETRIMINO_COLORS } from '../../types/constants';

interface CellProps {
  value: CellValue;
  isGhost?: boolean;
}

const Cell = ({ value, isGhost }: CellProps) => {
  const bg = value === 0 ? 'transparent'
    : value === 'penalty' ? TETRIMINO_COLORS.penalty
    : isGhost ? `${value}44`
    : value as string;

  return (
    <div
      className={`cell ${value !== 0 ? 'cell--filled' : ''} ${isGhost ? 'cell--ghost' : ''} ${value === 'penalty' ? 'cell--penalty' : ''}`}
      style={{ backgroundColor: bg }}
    />
  );
};

export default Cell;
