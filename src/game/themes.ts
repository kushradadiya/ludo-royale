import { BoardThemeId, DiceDesignId, PlayerColor } from './types';

export interface DiceDesignMeta {
  id: DiceDesignId;
  name: string;
  tagline: string;
  category: 'Classic' | 'Luxury' | 'Sci-Fi' | 'Fantasy' | 'Artisan';
  soundMaterial: 'standard' | 'wood' | 'crystal' | 'metal';
  glyphMode: 'pips' | 'runes' | 'gems' | 'bauhaus';
  previewBg: string;
  accentColor: string;
}

export const DICE_DESIGNS: DiceDesignMeta[] = [
  {
    id: 'ivory',
    name: 'Classic Ivory Bone',
    tagline: 'Warm tournament resin with crimson ace pip',
    category: 'Classic',
    soundMaterial: 'standard',
    glyphMode: 'pips',
    previewBg: 'linear-gradient(135deg, #fffdf7 0%, #eadfcb 100%)',
    accentColor: '#c81e32',
  },
  {
    id: 'royal-gold',
    name: '24K Royal Bullion',
    tagline: 'Brushed champagne gold with obsidian diamond pips',
    category: 'Luxury',
    soundMaterial: 'metal',
    glyphMode: 'gems',
    previewBg: 'linear-gradient(135deg, #fbe28a 0%, #d49c2b 55%, #8f6314 100%)',
    accentColor: '#f6d365',
  },
  {
    id: 'obsidian-neon',
    name: 'Obsidian Cyber LED',
    tagline: 'Matte carbon core with electric laser pips',
    category: 'Sci-Fi',
    soundMaterial: 'metal',
    glyphMode: 'pips',
    previewBg: 'linear-gradient(135deg, #161b29 0%, #090c14 100%)',
    accentColor: '#22d3ee',
  },
  {
    id: 'crystal-sapphire',
    name: 'Frost Sapphire Glass',
    tagline: 'Translucent glacier prism with silver-ice refraction',
    category: 'Luxury',
    soundMaterial: 'crystal',
    glyphMode: 'gems',
    previewBg: 'linear-gradient(135deg, #7dd3fc 0%, #0284c7 60%, #1e3a8a 100%)',
    accentColor: '#7dd3fc',
  },
  {
    id: 'carved-wood',
    name: 'Walnut Heritage',
    tagline: 'Hand-turned dark walnut with inlaid brass dots',
    category: 'Artisan',
    soundMaterial: 'wood',
    glyphMode: 'pips',
    previewBg: 'linear-gradient(135deg, #8b5a2b 0%, #5c3718 65%, #3d220d 100%)',
    accentColor: '#f5c26b',
  },
  {
    id: 'dragon-rune',
    name: 'Draconic Ember Rune',
    tagline: 'Forged volcanic bronze engraved with Roman sigils',
    category: 'Fantasy',
    soundMaterial: 'metal',
    glyphMode: 'runes',
    previewBg: 'linear-gradient(135deg, #451018 0%, #24070c 60%, #7c2d12 100%)',
    accentColor: '#fb923c',
  },
  {
    id: 'bauhaus-matte',
    name: 'Nordic Bauhaus Matte',
    tagline: 'Gallery slate with color-coded geometric rings',
    category: 'Artisan',
    soundMaterial: 'standard',
    glyphMode: 'bauhaus',
    previewBg: 'linear-gradient(135deg, #f8fafc 0%, #dbe4f0 100%)',
    accentColor: '#6366f1',
  },
  {
    id: 'holo-prism',
    name: 'Aurora Holo Prism',
    tagline: 'Iridescent pearl spectrum with luminous star pips',
    category: 'Sci-Fi',
    soundMaterial: 'crystal',
    glyphMode: 'gems',
    previewBg: 'linear-gradient(135deg, #f472b6 0%, #a855f7 48%, #22d3ee 100%)',
    accentColor: '#e879f9',
  },
];

export interface BoardThemeMeta {
  id: BoardThemeId;
  name: string;
  subtitle: string;
  swatch: [string, string, string];
  colors: Record<PlayerColor, { main: string; light: string; dark: string; glow: string }>;
}

export const BOARD_THEMES: BoardThemeMeta[] = [
  {
    id: 'royal-emerald',
    name: 'Royal Emerald Lounge',
    subtitle: 'Obsidian velvet, brushed gold & jewel tokens',
    swatch: ['#071b16', '#103b2f', '#eab308'],
    colors: {
      red: { main: '#e11d48', light: '#fda4af', dark: '#881337', glow: 'rgba(225, 29, 72, 0.48)' },
      green: { main: '#10b981', light: '#6ee7b7', dark: '#065f46', glow: 'rgba(16, 185, 129, 0.48)' },
      yellow: { main: '#f59e0b', light: '#fde68a', dark: '#92400e', glow: 'rgba(245, 158, 11, 0.5)' },
      blue: { main: '#3b82f6', light: '#93c5fd', dark: '#1e3a8a', glow: 'rgba(59, 130, 246, 0.48)' },
    },
  },
  {
    id: 'heritage-wood',
    name: 'Grandmaster Walnut',
    subtitle: 'Warm heirloom woodgrain & parchment tiles',
    swatch: ['#2d1b10', '#f6efe2', '#c88a36'],
    colors: {
      red: { main: '#c92a2a', light: '#ffc9c9', dark: '#7b1414', glow: 'rgba(201, 42, 42, 0.45)' },
      green: { main: '#2b8a3e', light: '#b2f2bb', dark: '#14532d', glow: 'rgba(43, 138, 62, 0.45)' },
      yellow: { main: '#e69500', light: '#ffec99', dark: '#8a5300', glow: 'rgba(230, 149, 0, 0.45)' },
      blue: { main: '#1c7ed6', light: '#a5d8ff', dark: '#10447a', glow: 'rgba(28, 126, 214, 0.45)' },
    },
  },
  {
    id: 'cyber-arcade',
    name: 'Cyber Neon Grid',
    subtitle: 'Midnight circuit board with luminous neon lanes',
    swatch: ['#090d1a', '#151f38', '#22d3ee'],
    colors: {
      red: { main: '#ff2e63', light: '#ff8fb1', dark: '#9e0b34', glow: 'rgba(255, 46, 99, 0.65)' },
      green: { main: '#00f59b', light: '#8fffd4', dark: '#008754', glow: 'rgba(0, 245, 155, 0.6)' },
      yellow: { main: '#ffd12e', light: '#ffef9e', dark: '#9e7a00', glow: 'rgba(255, 209, 46, 0.6)' },
      blue: { main: '#00d2ff', light: '#8fecff', dark: '#007399', glow: 'rgba(0, 210, 255, 0.65)' },
    },
  },
  {
    id: 'nordic-marble',
    name: 'Alabaster Marble',
    subtitle: 'Crisp studio porcelain with modern satin accents',
    swatch: ['#eef2f7', '#ffffff', '#6366f1'],
    colors: {
      red: { main: '#ef4444', light: '#fecaca', dark: '#991b1b', glow: 'rgba(239, 68, 68, 0.4)' },
      green: { main: '#16a34a', light: '#bbf7d0', dark: '#14532d', glow: 'rgba(22, 163, 74, 0.4)' },
      yellow: { main: '#eab308', light: '#fef08a', dark: '#854d0e', glow: 'rgba(234, 179, 8, 0.42)' },
      blue: { main: '#2563eb', light: '#bfdbfe', dark: '#1e3a8a', glow: 'rgba(37, 99, 235, 0.4)' },
    },
  },
];

export function getDiceMeta(id: DiceDesignId): DiceDesignMeta {
  return DICE_DESIGNS.find((d) => d.id === id) ?? DICE_DESIGNS[0];
}

export function getBoardTheme(id: BoardThemeId): BoardThemeMeta {
  return BOARD_THEMES.find((t) => t.id === id) ?? BOARD_THEMES[0];
}
