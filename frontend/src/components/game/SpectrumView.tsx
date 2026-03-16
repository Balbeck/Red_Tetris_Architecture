import type { ISpectrumData } from '../../types';
import { BOARD_HEIGHT } from '../../types/constants';

interface SpectrumViewProps {
  spectrum: ISpectrumData;
}

const SpectrumView = ({ spectrum }: SpectrumViewProps) => (
  <div className={`spectrum-view ${!spectrum.isAlive ? 'spectrum-view--dead' : ''}`}>
    <p className="spectrum-view__name">{spectrum.playerName}</p>
    {!spectrum.isAlive && <p className="spectrum-view__dead">💀 Eliminated</p>}
    <div className="spectrum-view__bars">
      {spectrum.heights.map((h, i) => (
        <div key={i} className="spectrum-view__bar-wrap">
          <div
            className="spectrum-view__bar"
            style={{ height: `${(h / BOARD_HEIGHT) * 100}%` }}
          />
        </div>
      ))}
    </div>
  </div>
);

export default SpectrumView;
