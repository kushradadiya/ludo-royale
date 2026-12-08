import React from 'react';

export const Intro2DShowcase: React.FC = () => {
  return (
    <div className="intro-2d-bg" aria-hidden="true">
      {/* Warm spotlight halo behind mascot */}
      <div className="bg-radial-halo" />

      {/* Centered 2.5D Vector Diorama: Board + Pawns + Dice-King Mascot + Coins + Dice */}
      <div className="diorama-2d-stage">
        {/* Floating Left Gold Die */}
        <div className="float-die die-left">
          <svg viewBox="0 0 64 64" className="die-svg">
            <defs>
              <linearGradient id="goldDieGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#a16207" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#goldDieGrad)" stroke="#fef9c3" strokeWidth="2.5" />
            <circle cx="20" cy="20" r="5" fill="#1e293b" />
            <circle cx="44" cy="20" r="5" fill="#1e293b" />
            <circle cx="32" cy="32" r="5" fill="#be123c" />
            <circle cx="20" cy="44" r="5" fill="#1e293b" />
            <circle cx="44" cy="44" r="5" fill="#1e293b" />
          </svg>
        </div>

        {/* Floating Right Cyber Die */}
        <div className="float-die die-right">
          <svg viewBox="0 0 64 64" className="die-svg">
            <rect x="4" y="4" width="56" height="56" rx="14" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5" />
            <circle cx="20" cy="18" r="4.5" fill="#22d3ee" />
            <circle cx="44" cy="18" r="4.5" fill="#22d3ee" />
            <circle cx="20" cy="32" r="4.5" fill="#22d3ee" />
            <circle cx="44" cy="32" r="4.5" fill="#22d3ee" />
            <circle cx="20" cy="46" r="4.5" fill="#22d3ee" />
            <circle cx="44" cy="46" r="4.5" fill="#22d3ee" />
          </svg>
        </div>

        {/* Floating Coins & Gems */}
        <div className="float-coin coin-1">🪙</div>
        <div className="float-coin coin-2">💎</div>
        <div className="float-coin coin-3">🪙</div>

        {/* 2.5D Perspective Ludo Board Plate */}
        <div className="board-2d-perspective">
          <svg viewBox="0 0 320 200" className="board-2d-svg">
            <defs>
              <linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#000000" floodOpacity="0.55" />
              </filter>
            </defs>

            {/* Pedestal Extrusion */}
            <polygon points="18,108 160,186 302,108 302,122 160,198 18,122" fill="#78350f" />
            {/* Board Outer Diamond */}
            <polygon
              points="160,18 302,102 160,184 18,102"
              fill="#e2e8f0"
              stroke="url(#rimGrad)"
              strokeWidth="6"
              filter="url(#softShadow)"
            />

            {/* 4 Corner Quadrants */}
            <polygon points="160,26 218,60 160,94 102,60" fill="#059669" stroke="#064e3b" strokeWidth="1.5" />
            <polygon points="228,66 292,102 228,138 164,102" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
            <polygon points="160,110 218,144 160,176 102,144" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.5" />
            <polygon points="92,66 156,102 92,138 28,102" fill="#e11d48" stroke="#881337" strokeWidth="1.5" />

            {/* Crisp Inner Yard Plates */}
            <polygon points="160,42 196,62 160,82 124,62" fill="#f8fafc" stroke="#059669" strokeWidth="1.5" />
            <polygon points="228,82 266,102 228,122 190,102" fill="#f8fafc" stroke="#d97706" strokeWidth="1.5" />
            <polygon points="160,124 196,144 160,164 124,144" fill="#f8fafc" stroke="#2563eb" strokeWidth="1.5" />
            <polygon points="92,82 130,102 92,122 54,102" fill="#f8fafc" stroke="#e11d48" strokeWidth="1.5" />

            {/* Center Crown Medallion */}
            <polygon points="160,82 192,102 160,122 128,102" fill="#0f172a" stroke="#fde047" strokeWidth="2.5" />
            <circle cx="160" cy="102" r="8" fill="#fde047" />
          </svg>

          {/* 4 Glossy 2.5D Pawns on the corners */}
          <div className="pawn-2d pawn-red">
            <span className="pawn-head" />
            <span className="pawn-cone" />
          </div>
          <div className="pawn-2d pawn-green">
            <span className="pawn-head" />
            <span className="pawn-cone" />
          </div>
          <div className="pawn-2d pawn-blue">
            <span className="pawn-head" />
            <span className="pawn-cone" />
          </div>
          <div className="pawn-2d pawn-yellow">
            <span className="pawn-head" />
            <span className="pawn-cone" />
          </div>

          {/* Centerpiece Royal Dice-King Mascot */}
          <div className="mascot-2d-wrap">
            <svg viewBox="0 0 160 190" className="mascot-2d-svg">
              <defs>
                <linearGradient id="crownGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
                <linearGradient id="tunicRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#9f1239" />
                </linearGradient>
                <linearGradient id="capeBlue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1e3a8a" />
                </linearGradient>
              </defs>

              {/* Ground Shadow */}
              <ellipse cx="80" cy="176" rx="40" ry="9" fill="rgba(0,0,0,0.45)" />

              {/* Flowing Royal Cape */}
              <path d="M46,98 L24,158 Q80,172 136,158 L114,98 Z" fill="url(#capeBlue)" stroke="#1d4ed8" strokeWidth="2" />

              {/* Boots */}
              <ellipse cx="64" cy="168" rx="13" ry="8" fill="#d97706" stroke="#fef08a" strokeWidth="1.5" />
              <ellipse cx="96" cy="168" rx="13" ry="8" fill="#d97706" stroke="#fef08a" strokeWidth="1.5" />

              {/* Tunic */}
              <rect x="52" y="96" width="56" height="62" rx="16" fill="url(#tunicRed)" stroke="#fda4af" strokeWidth="2" />
              {/* Gold Belt */}
              <rect x="50" y="128" width="60" height="12" rx="4" fill="url(#crownGold)" />
              <circle cx="80" cy="134" r="7" fill="#0f172a" stroke="#fef08a" strokeWidth="2" />

              {/* Left Arm holding Golden Bell */}
              <g className="mascot-wave-arm">
                <path d="M52,108 Q30,104 26,84" fill="none" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" />
                <circle cx="24" cy="80" r="8" fill="#1d4ed8" />
                {/* Golden Bell */}
                <path d="M12,72 L30,72 L26,52 Q21,46 16,52 Z" fill="url(#crownGold)" stroke="#fef9c3" strokeWidth="1.5" />
                <circle cx="21" cy="75" r="3.5" fill="#fde047" />
              </g>

              {/* Right Arm holding Glowing Token Shield */}
              <path d="M108,108 Q128,112 136,92" fill="none" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" />
              <circle cx="136" cy="90" r="8" fill="#1d4ed8" />
              <rect x="128" y="64" width="22" height="30" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <circle cx="139" cy="79" r="6" fill="#10b981" />

              {/* Dice-Cube Head */}
              <rect x="44" y="38" width="72" height="64" rx="16" fill="#fffdf7" stroke="#e2d5bc" strokeWidth="3" />
              {/* Cute Rosy Cheeks */}
              <circle cx="58" cy="78" r="6" fill="#fda4af" opacity="0.75" />
              <circle cx="102" cy="78" r="6" fill="#fda4af" opacity="0.75" />
              {/* Eyes */}
              <circle cx="65" cy="64" r="6.5" fill="#0f172a" />
              <circle cx="95" cy="64" r="6.5" fill="#0f172a" />
              <circle cx="67" cy="61.5" r="2.2" fill="#ffffff" />
              <circle cx="97" cy="61.5" r="2.2" fill="#ffffff" />
              {/* Happy Smile */}
              <path d="M70,78 Q80,88 90,78" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />

              {/* Royal Crown */}
              <path d="M52,40 L48,14 L67,26 L80,8 L93,26 L112,14 L108,40 Z" fill="url(#crownGold)" stroke="#fef9c3" strokeWidth="2" />
              <circle cx="80" cy="8" r="4" fill="#f43f5e" />
              <circle cx="48" cy="14" r="3.5" fill="#38bdf8" />
              <circle cx="112" cy="14" r="3.5" fill="#10b981" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
