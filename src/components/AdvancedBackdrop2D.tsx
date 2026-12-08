import React from 'react';
import { BoardThemeId, GameMode } from '../game/types';

export type BackdropVariant = 'hub' | GameMode | 'passplay';

interface AdvancedBackdrop2DProps {
  variant: BackdropVariant;
  themeId: BoardThemeId;
}

const SPARKLES = [
  { left: '8%', top: '18%', delay: '0s', size: 6 },
  { left: '16%', top: '76%', delay: '0.8s', size: 7 },
  { left: '28%', top: '26%', delay: '1.5s', size: 5 },
  { left: '72%', top: '20%', delay: '0.4s', size: 7 },
  { left: '86%', top: '34%', delay: '1.9s', size: 6 },
  { left: '91%', top: '72%', delay: '1.1s', size: 8 },
  { left: '12%', top: '48%', delay: '2.2s', size: 5 },
  { left: '80%', top: '84%', delay: '0.6s', size: 6 },
];

const VARIANT_PALETTES: Record<
  BackdropVariant,
  { stroke: string; accent: string; sparkle: string }
> = {
  hub: {
    stroke: 'rgba(255, 255, 255, 0.08)',
    accent: 'rgba(250, 204, 21, 0.16)',
    sparkle: '#fde047',
  },
  classic: {
    stroke: 'rgba(147, 197, 253, 0.11)',
    accent: 'rgba(250, 204, 21, 0.17)',
    sparkle: '#93c5fd',
  },
  passplay: {
    stroke: 'rgba(249, 168, 212, 0.12)',
    accent: 'rgba(253, 224, 71, 0.16)',
    sparkle: '#f472b6',
  },
  rush: {
    stroke: 'rgba(253, 186, 116, 0.13)',
    accent: 'rgba(34, 211, 238, 0.18)',
    sparkle: '#fb923c',
  },
  master: {
    stroke: 'rgba(253, 164, 175, 0.12)',
    accent: 'rgba(244, 63, 94, 0.2)',
    sparkle: '#fb7185',
  },
  team: {
    stroke: 'rgba(125, 211, 252, 0.12)',
    accent: 'rgba(250, 204, 21, 0.18)',
    sparkle: '#38bdf8',
  },
};

export const AdvancedBackdrop2D: React.FC<AdvancedBackdrop2DProps> = ({
  variant,
  themeId,
}) => {
  const isLightTheme = themeId === 'nordic-marble';
  const pal = VARIANT_PALETTES[variant];
  const strokeTone = isLightTheme ? 'rgba(79, 70, 229, 0.12)' : pal.stroke;
  const accentTone = isLightTheme ? 'rgba(79, 70, 229, 0.18)' : pal.accent;

  const renderPatternMotif = () => {
    if (variant === 'rush') {
      // Speed Chevrons + Lightning Bolt + Quick Dice
      return (
        <>
          <polyline
            points="16,44 36,24 56,44"
            fill="none"
            stroke={accentTone}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="16,60 36,40 56,60"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="108,16 94,40 105,40 96,64 120,34 108,34"
            fill="none"
            stroke={accentTone}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="78"
            y="82"
            width="44"
            height="44"
            rx="10"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2"
          />
          <circle cx="92" cy="96" r="3.2" fill={accentTone} />
          <circle cx="108" cy="112" r="3.2" fill={accentTone} />
          <circle cx="28" cy="108" r="14" fill="none" stroke={strokeTone} strokeWidth="2" strokeDasharray="5 4" />
        </>
      );
    }

    if (variant === 'master') {
      // Cutthroat Crossed Blades + Hex Shield
      return (
        <>
          <path
            d="M20,20 L54,54 M54,20 L20,54"
            stroke={accentTone}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="37" cy="37" r="18" fill="none" stroke={strokeTone} strokeWidth="1.8" />
          <path
            d="M104,16 L124,25 L122,46 Q104,60 104,60 Q104,60 86,46 L84,25 Z"
            fill="none"
            stroke={accentTone}
            strokeWidth="2.2"
          />
          <polygon
            points="36,84 52,102 36,120 20,102"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2"
          />
          <rect
            x="82"
            y="82"
            width="44"
            height="44"
            rx="9"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2"
          />
          <circle cx="104" cy="104" r="5" fill={accentTone} />
        </>
      );
    }

    if (variant === 'team') {
      // 2v2 Dual Shields + Linked Rings + Crowns
      return (
        <>
          <path
            d="M34,14 L52,22 L50,42 L34,54 L18,42 L16,22 Z"
            fill="none"
            stroke={accentTone}
            strokeWidth="2.2"
          />
          <path
            d="M104,78 L122,86 L120,106 L104,118 L88,106 L86,86 Z"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2.2"
          />
          <circle cx="96" cy="34" r="14" fill="none" stroke={strokeTone} strokeWidth="2" />
          <circle cx="112" cy="34" r="14" fill="none" stroke={accentTone} strokeWidth="2" />
          <path
            d="M18,112 L16,96 L26,102 L34,92 L42,102 L52,96 L50,112 Z"
            fill="none"
            stroke={accentTone}
            strokeWidth="2"
          />
        </>
      );
    }

    if (variant === 'passplay') {
      // Social Twin Pawns + Hearts / Stars
      return (
        <>
          <circle cx="28" cy="26" r="8" fill="none" stroke={accentTone} strokeWidth="2.2" />
          <path d="M18,52 Q28,36 38,52 Z" fill="none" stroke={accentTone} strokeWidth="2" />
          <circle cx="48" cy="28" r="7" fill="none" stroke={strokeTone} strokeWidth="2" />
          <path d="M39,52 Q48,38 57,52 Z" fill="none" stroke={strokeTone} strokeWidth="2" />
          <rect
            x="82"
            y="16"
            width="42"
            height="42"
            rx="10"
            fill="none"
            stroke={strokeTone}
            strokeWidth="2"
          />
          <circle cx="94" cy="28" r="3.2" fill={accentTone} />
          <circle cx="112" cy="46" r="3.2" fill={accentTone} />
          <polygon
            points="36,84 40,94 51,94 42,100 45,110 36,104 27,110 30,100 21,94 32,94"
            fill="none"
            stroke={accentTone}
            strokeWidth="1.8"
          />
          <circle cx="104" cy="102" r="16" fill="none" stroke={strokeTone} strokeWidth="2" />
        </>
      );
    }

    if (variant === 'classic') {
      // Classic Tournament Grid + 6-pip Dice + Stars
      return (
        <>
          <rect x="14" y="14" width="46" height="46" rx="8" fill="none" stroke={strokeTone} strokeWidth="2" />
          <line x1="37" y1="14" x2="37" y2="60" stroke={strokeTone} strokeWidth="1.4" />
          <line x1="14" y1="37" x2="60" y2="37" stroke={strokeTone} strokeWidth="1.4" />
          <circle cx="37" cy="37" r="6" fill={accentTone} />
          <rect x="82" y="78" width="46" height="46" rx="10" fill="none" stroke={accentTone} strokeWidth="2" />
          <circle cx="95" cy="90" r="3" fill={accentTone} />
          <circle cx="115" cy="90" r="3" fill={accentTone} />
          <circle cx="95" cy="101" r="3" fill={accentTone} />
          <circle cx="115" cy="101" r="3" fill={accentTone} />
          <circle cx="95" cy="112" r="3" fill={accentTone} />
          <circle cx="115" cy="112" r="3" fill={accentTone} />
          <polygon
            points="105,16 109,25 119,25 111,31 114,40 105,34 96,40 99,31 91,25 101,25"
            fill="none"
            stroke={accentTone}
            strokeWidth="1.8"
          />
        </>
      );
    }

    // Default 'hub': Miniature Ludo Boards + 5-pip Dice + Crown
    return (
      <>
        <rect x="10" y="10" width="52" height="52" rx="8" fill="none" stroke={strokeTone} strokeWidth="2" />
        <rect x="14" y="14" width="18" height="18" rx="3" fill={strokeTone} />
        <rect x="40" y="14" width="18" height="18" rx="3" fill={strokeTone} />
        <rect x="14" y="40" width="18" height="18" rx="3" fill={strokeTone} />
        <rect x="40" y="40" width="18" height="18" rx="3" fill={strokeTone} />
        <circle cx="36" cy="36" r="5" fill={accentTone} />
        <rect x="78" y="76" width="48" height="48" rx="10" fill="none" stroke={accentTone} strokeWidth="2" />
        <circle cx="92" cy="90" r="3.5" fill={accentTone} />
        <circle cx="112" cy="90" r="3.5" fill={accentTone} />
        <circle cx="102" cy="100" r="3.8" fill={strokeTone} />
        <circle cx="92" cy="110" r="3.5" fill={accentTone} />
        <circle cx="112" cy="110" r="3.5" fill={accentTone} />
        <path d="M22,114 L20,98 L30,104 L38,94 L46,104 L56,98 L54,114 Z" fill="none" stroke={accentTone} strokeWidth="1.8" />
      </>
    );
  };

  return (
    <div
      className={`adv-backdrop-2d variant-${variant} theme-bg-${themeId}`}
      aria-hidden="true"
    >
      {/* Tiled Diagonal Mode-Specific Vector Wallpaper */}
      <svg className="adv-pattern-svg" width="100%" height="100%">
        <defs>
          <pattern
            id={`veloraTile-${variant}`}
            width="140"
            height="140"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            {renderPatternMotif()}
          </pattern>
        </defs>
        <rect
          width="120%"
          height="120%"
          x="-10%"
          y="-10%"
          fill={`url(#veloraTile-${variant})`}
        />
      </svg>

      {/* Mode-Specific Ambient Glow Orbs */}
      <div className="adv-glow-layer">
        <span className="adv-orb orb-primary" />
        <span className="adv-orb orb-secondary" />
        {variant === 'rush' && <div className="adv-rush-stripes" />}
      </div>

      {/* Floating Peripheral Vector Motifs */}
      <div className="adv-periphery-icons">
        <svg className="periph-icon pi-1" viewBox="0 0 48 48">
          <rect x="6" y="6" width="36" height="36" rx="9" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="2" />
          <circle cx="17" cy="17" r="3" fill="currentColor" />
          <circle cx="31" cy="17" r="3" fill="currentColor" />
          <circle cx="24" cy="24" r="3" fill="currentColor" />
          <circle cx="17" cy="31" r="3" fill="currentColor" />
          <circle cx="31" cy="31" r="3" fill="currentColor" />
        </svg>

        <svg className="periph-icon pi-2" viewBox="0 0 48 48">
          <path d="M10,36 L8,16 L19,23 L24,11 L29,23 L40,16 L38,36 Z" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="2" />
        </svg>

        <svg className="periph-icon pi-3" viewBox="0 0 48 48">
          <polygon points="24,6 29,18 42,18 31,26 35,39 24,31 13,39 17,26 6,18 19,18" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Soft Floating Sparkle Motes */}
      <div className="bg-sparkles-layer">
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="bg-sparkle"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              background: pal.sparkle,
              boxShadow: `0 0 10px ${pal.sparkle}`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
