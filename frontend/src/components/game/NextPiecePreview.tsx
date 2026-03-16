import { useAppSelector } from '../../store/hooks';
import { TETRIMINO_COLORS } from '../../types/constants';

const NextPiecePreview = () => {
  const { nextPiece } = useAppSelector(s => s.game);
  if (!nextPiece) return <div className="next-piece-preview"><p>Next</p></div>;

  const color = TETRIMINO_COLORS[nextPiece.type] ?? nextPiece.color;

  return (
    <div className="next-piece-preview">
      <h4 className="next-piece-preview__title">Next</h4>
      <div className="next-piece-preview__grid">
        {nextPiece.shape.map((row, y) => (
          <div key={y} className="next-piece-preview__row">
            {row.map((cell, x) => (
              <div
                key={x}
                className={`next-piece-preview__cell ${cell ? 'next-piece-preview__cell--filled' : ''}`}
                style={{ backgroundColor: cell ? color : 'transparent' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NextPiecePreview;
