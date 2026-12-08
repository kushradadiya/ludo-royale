import React, { useState } from 'react';
import { Check, Palette, Sparkles, Volume2, X } from 'lucide-react';
import { BOARD_THEMES, DICE_DESIGNS, getDiceMeta } from '../game/themes';
import { soundEngine } from '../game/sound';
import {
  BoardThemeId,
  DiceDesignId,
  PlayerColor,
  PlayerState,
} from '../game/types';
import { Dice3D } from './Dice3D';

interface DiceStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: PlayerState[];
  activePlayerColor: PlayerColor;
  boardTheme: BoardThemeId;
  onChangeBoardTheme: (theme: BoardThemeId) => void;
  onAssignDice: (target: PlayerColor | 'all', design: DiceDesignId) => void;
}

export const DiceStudioModal: React.FC<DiceStudioModalProps> = ({
  isOpen,
  onClose,
  players,
  activePlayerColor,
  boardTheme,
  onChangeBoardTheme,
  onAssignDice,
}) => {
  const [targetSeat, setTargetSeat] = useState<PlayerColor | 'all'>(
    activePlayerColor
  );
  const [previewRolls, setPreviewRolls] = useState<
    Partial<Record<DiceDesignId, { val: number; rolling: boolean }>>
  >({});

  if (!isOpen) return null;

  const selectedDesignForTarget =
    targetSeat === 'all'
      ? players[0]?.diceDesign
      : players.find((p) => p.color === targetSeat)?.diceDesign;

  const handleTestRoll = (id: DiceDesignId) => {
    const meta = getDiceMeta(id);
    soundEngine.playDiceRoll(meta.soundMaterial);
    const nextVal = Math.floor(Math.random() * 6) + 1;
    setPreviewRolls((prev) => ({
      ...prev,
      [id]: { val: nextVal, rolling: true },
    }));
    window.setTimeout(() => {
      setPreviewRolls((prev) => ({
        ...prev,
        [id]: { val: nextVal, rolling: false },
      }));
      soundEngine.playDiceLand(nextVal === 6);
    }, 520);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="studio-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Dice and Theme Studio"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Sparkles size={18} />
            </div>
            <div>
              <h2>Dice &amp; Table Studio</h2>
              <p>
                8 bespoke 3D dice materials &amp; 4 luxury board themes — tap any
                die to test-roll
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Studio"
          >
            <X size={18} />
          </button>
        </div>

        <div className="studio-body">
          {/* Target Player Selector */}
          <div className="studio-section">
            <div className="section-label-row">
              <span className="section-label">Equip Dice For</span>
              <span className="section-hint">
                <Volume2 size={13} /> Each material has custom acoustics
              </span>
            </div>
            <div className="target-pill-row">
              <button
                type="button"
                className={`target-pill ${targetSeat === 'all' ? 'is-active' : ''}`}
                onClick={() => setTargetSeat('all')}
              >
                All Players
              </button>
              {players.map((p) => (
                <button
                  key={p.color}
                  type="button"
                  className={`target-pill seat-${p.color} ${
                    targetSeat === p.color ? 'is-active' : ''
                  }`}
                  onClick={() => setTargetSeat(p.color)}
                >
                  <span>{p.avatar}</span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 8 Dice Designs Grid */}
          <div className="dice-studio-grid">
            {DICE_DESIGNS.map((d) => {
              const isSelected = selectedDesignForTarget === d.id;
              const rollState = previewRolls[d.id];
              return (
                <div
                  key={d.id}
                  className={`dice-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onAssignDice(targetSeat, d.id)}
                >
                  <div className="dice-card-top">
                    <span className="dice-cat-badge">{d.category}</span>
                    {isSelected && (
                      <span className="dice-equipped-badge">
                        <Check size={12} /> Equipped
                      </span>
                    )}
                  </div>

                  <div
                    className="dice-card-stage"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTestRoll(d.id);
                    }}
                    title="Click to test roll this die"
                  >
                    <Dice3D
                      value={rollState?.val ?? 6}
                      rolling={Boolean(rollState?.rolling)}
                      design={d.id}
                      size={56}
                    />
                  </div>

                  <div className="dice-card-info">
                    <h3>{d.name}</h3>
                    <p>{d.tagline}</p>
                  </div>

                  <div className="dice-card-actions">
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTestRoll(d.id);
                      }}
                    >
                      Test Roll
                    </button>
                    <button
                      type="button"
                      className={`btn-equip-sm ${isSelected ? 'is-equipped' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAssignDice(targetSeat, d.id);
                      }}
                    >
                      {isSelected ? 'Equipped' : 'Equip'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Board Themes Section */}
          <div className="studio-section">
            <div className="section-label-row">
              <span className="section-label">
                <Palette size={14} /> Board &amp; Table Theme
              </span>
            </div>
            <div className="theme-grid">
              {BOARD_THEMES.map((t) => {
                const active = boardTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-card ${active ? 'is-active' : ''}`}
                    onClick={() => onChangeBoardTheme(t.id)}
                  >
                    <div className="theme-swatches">
                      {t.swatch.map((hex, i) => (
                        <span
                          key={i}
                          className="swatch-dot"
                          style={{ background: hex }}
                        />
                      ))}
                    </div>
                    <div className="theme-meta">
                      <strong>{t.name}</strong>
                      <span>{t.subtitle}</span>
                    </div>
                    {active && <Check size={16} className="theme-check" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
