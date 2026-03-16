import { useEffect } from 'react';
import type { Direction } from '../types';

interface UseKeyboardOptions {
  isPlaying: boolean;
  isPaused: boolean;
  onMove: (direction: Direction) => void;
  onPause?: () => void;
}

export const useKeyboard = ({ isPlaying, isPaused, onMove, onPause }: UseKeyboardOptions) => {
  useEffect(() => {
    if (!isPlaying) return;

    const keyMap: Record<string, Direction> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'rotate',
      ArrowDown: 'down',
      ' ': 'drop',
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        onPause?.();
        return;
      }
      const direction = keyMap[e.key];
      if (direction) {
        e.preventDefault();
        if (!isPaused) onMove(direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isPaused, onMove, onPause]);
};
