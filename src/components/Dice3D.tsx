import React from 'react';
import { DICE_DESIGNS, getDiceMeta } from '../game/themes';
import { DiceDesignId, PlayerColor } from '../game/types';

interface Dice3DProps {
  value: number | null;
  design: DiceDesignId;
  rolling: boolean;
  size?: number;
  playerColor?: PlayerColor;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
}

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const RUNE_NUMERALS: Record<number, { symbol: string; label: string }> = {
  1: { symbol: 'Ⅰ', label: 'SOL' },
  2: { symbol: 'Ⅱ', label: 'DUO' },
  3: { symbol: 'Ⅲ', label: 'TRI' },
  4: { symbol: 'Ⅳ', label: 'IGN' },
  5: { symbol: 'Ⅴ', label: 'DRA' },
  6: { symbol: 'Ⅵ', label: 'REX' },
};

const BAUHAUS_COLORS: Record<number, string> = {
  1: '#ef4444',
  2: '#3b82f6',
  3: '#eab308',
  4: '#10b981',
  5: '#8b5cf6',
  6: '#ec4899',
};

// Target rotation for each face 1..6 to face front
const FACE_TRANSFORMS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(-90deg) rotateY(0deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(90deg) rotateY(0deg)',
  6: 'rotateX(180deg) rotateY(0deg)',
};

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  design,
  rolling,
  size = 64,
  playerColor,
  disabled = false,
  onClick,
  title,
}) => {
  const meta = getDiceMeta(design) ?? DICE_DESIGNS[0];
  const displayVal = value ?? 6;
  const half = size / 2;

  const renderFaceContent = (faceNum: number) => {
    if (meta.glyphMode === 'runes') {
      const rune = RUNE_NUMERALS[faceNum];
      return (
        <div className="dice-rune-face">
          <span className="dice-rune-glyph">{rune.symbol}</span>
          <span className="dice-rune-sub">{rune.label}</span>
        </div>
      );
    }

    const activePips = new Set(PIP_LAYOUTS[faceNum]);
    return (
      <div className="dice-pip-grid">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isOn = activePips.has(idx);
          const isAce = faceNum === 1 && idx === 4;
          const bauhausColor =
            meta.glyphMode === 'bauhaus' ? BAUHAUS_COLORS[faceNum] : undefined;
          return (
            <span
              key={idx}
              className={`dice-pip ${isOn ? 'is-on' : ''} ${isAce ? 'is-ace' : ''} ${
                meta.glyphMode === 'gems' ? 'is-gem' : ''
              } ${meta.glyphMode === 'bauhaus' ? 'is-bauhaus' : ''}`}
              style={
                isOn && bauhausColor
                  ? ({
                      '--pip-accent': bauhausColor,
                    } as React.CSSProperties)
                  : undefined
              }
            />
          );
        })}
      </div>
    );
  };

  const facePlacements: { face: number; transform: string }[] = [
    { face: 1, transform: `rotateY(0deg) translateZ(${half}px)` },
    { face: 2, transform: `rotateX(90deg) translateZ(${half}px)` },
    { face: 3, transform: `rotateY(90deg) translateZ(${half}px)` },
    { face: 4, transform: `rotateY(-90deg) translateZ(${half}px)` },
    { face: 5, transform: `rotateX(-90deg) translateZ(${half}px)` },
    { face: 6, transform: `rotateY(180deg) translateZ(${half}px)` },
  ];

  const cubeStyle = {
    width: `${size}px`,
    height: `${size}px`,
    transform: rolling ? undefined : FACE_TRANSFORMS[displayVal],
    '--dice-size': `${size}px`,
  } as React.CSSProperties;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title ?? `Dice showing ${displayVal}`}
      className={`dice-stage dice-design-${design} ${rolling ? 'is-rolling' : ''} ${
        !disabled && onClick ? 'is-interactive' : ''
      } ${playerColor ? `dice-owner-${playerColor}` : ''}`}
      style={{ width: size, height: size }}
    >
      <div className="dice-shadow" />
      <div className="dice-cube" style={cubeStyle}>
        {facePlacements.map(({ face, transform }) => (
          <div
            key={face}
            className={`dice-face dice-face-${face}`}
            style={{ transform }}
          >
            {renderFaceContent(face)}
          </div>
        ))}
      </div>
    </button>
  );
};
