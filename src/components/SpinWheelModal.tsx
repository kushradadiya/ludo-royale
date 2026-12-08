import React, { useState } from 'react';
import { Coins, Gem, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../game/sound';

interface SpinWheelModalProps {
  isOpen: boolean;
  coins: number;
  freeSpins: number;
  onClose: () => void;
  onClaimSpin: (reward: { coins?: number; gems?: number; costCoins: number }) => void;
}

const WEDGES: {
  label: string;
  coins?: number;
  gems?: number;
  color: string;
}[] = [
  { label: '50', coins: 50, color: '#1e3a8a' },
  { label: '200', coins: 200, color: '#0284c7' },
  { label: '100', coins: 100, color: '#1e3a8a' },
  { label: '500', coins: 500, color: '#e11d48' },
  { label: '150', coins: 150, color: '#0284c7' },
  { label: '15 💎', gems: 15, color: '#7c3aed' },
  { label: '300', coins: 300, color: '#1e3a8a' },
  { label: '1000', coins: 1000, color: '#d97706' },
  { label: '100', coins: 100, color: '#0284c7' },
  { label: '250', coins: 250, color: '#059669' },
];

export const SpinWheelModal: React.FC<SpinWheelModalProps> = ({
  isOpen,
  coins,
  freeSpins,
  onClose,
  onClaimSpin,
}) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const canAffordPaid = coins >= 50;
  const canSpin = !spinning && (freeSpins > 0 || canAffordPaid);

  const handleSpin = () => {
    if (!canSpin) return;
    const costCoins = freeSpins > 0 ? 0 : 50;
    const chosenIdx = Math.floor(Math.random() * WEDGES.length);
    const sliceDeg = 360 / WEDGES.length;
    // Pointer is at top (0 deg). Wedge i center is at i*sliceDeg + sliceDeg/2
    const targetWedgeAngle = chosenIdx * sliceDeg + sliceDeg / 2;
    const extraTurns = 5 * 360;
    const nextRotation =
      rotation +
      extraTurns +
      (360 - (rotation % 360)) +
      (360 - targetWedgeAngle);

    setSpinning(true);
    setLastResult(null);
    setRotation(nextRotation);

    // Peg tick sounds during deceleration
    const tickDelays = [120, 260, 420, 620, 860, 1150, 1500, 1950, 2500, 3100];
    tickDelays.forEach((d) => {
      window.setTimeout(() => soundEngine.playWheelTick(), d);
    });

    window.setTimeout(() => {
      const prize = WEDGES[chosenIdx];
      setSpinning(false);
      setLastResult(
        prize.gems
          ? `Won +${prize.gems} Gems!`
          : `Won +${prize.coins} Coins!`
      );
      soundEngine.playCoinReward();
      onClaimSpin({
        coins: prize.coins,
        gems: prize.gems,
        costCoins,
      });
    }, 3650);
  };

  const sliceDeg = 360 / WEDGES.length;

  return (
    <div className="modal-backdrop" onClick={!spinning ? onClose : undefined}>
      <div
        className="wheel-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Wheel of Coins"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Sparkles size={18} />
            </div>
            <div>
              <h2>WHEEL OF COINS</h2>
              <p>
                {freeSpins > 0
                  ? `${freeSpins} Free Spin available!`
                  : 'Spin for 50 Coins to win up to 1,000 Coins or 15 Gems'}
              </p>
            </div>
          </div>
          {!spinning && (
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="wheel-stage">
          <div className="wheel-pointer" aria-hidden="true" />
          <div
            className="wheel-disc"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 3.6s cubic-bezier(0.14, 0.85, 0.22, 1)'
                : 'none',
            }}
          >
            <svg viewBox="0 0 200 200" className="wheel-svg">
              <circle cx="100" cy="100" r="98" fill="#eab308" />
              {WEDGES.map((w, i) => {
                const startAng = ((i * sliceDeg - 90) * Math.PI) / 180;
                const endAng = (((i + 1) * sliceDeg - 90) * Math.PI) / 180;
                const x1 = 100 + 91 * Math.cos(startAng);
                const y1 = 100 + 91 * Math.sin(startAng);
                const x2 = 100 + 91 * Math.cos(endAng);
                const y2 = 100 + 91 * Math.sin(endAng);
                const midAng = (startAng + endAng) / 2;
                const tx = 100 + 60 * Math.cos(midAng);
                const ty = 100 + 60 * Math.sin(midAng);
                const rotDeg = (midAng * 180) / Math.PI + 90;

                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A91,91 0 0,1 ${x2},${y2} Z`}
                      fill={w.color}
                      stroke="#fde047"
                      strokeWidth="1.2"
                    />
                    <text
                      x={tx}
                      y={ty}
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="800"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${rotDeg}, ${tx}, ${ty})`}
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="22" fill="#0f172a" stroke="#fde047" strokeWidth="3" />
            </svg>
          </div>
          <button
            type="button"
            className="wheel-center-spin"
            disabled={!canSpin}
            onClick={handleSpin}
          >
            {spinning ? '...' : 'SPIN'}
          </button>
        </div>

        {lastResult && (
          <div className="wheel-result-banner">
            {lastResult.includes('Gems') ? <Gem size={16} /> : <Coins size={16} />}
            <span>{lastResult}</span>
          </div>
        )}

        <button
          type="button"
          className="btn-primary-lg"
          disabled={!canSpin}
          onClick={handleSpin}
        >
          {spinning
            ? 'Spinning...'
            : freeSpins > 0
              ? 'SPIN FREE'
              : canAffordPaid
                ? 'SPIN (50 COINS)'
                : 'Need 50 Coins'}
        </button>
      </div>
    </div>
  );
};
