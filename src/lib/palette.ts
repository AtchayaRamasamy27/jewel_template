import type { Palette } from "./content";

const toHsl = (hex: string): [number, number, number] => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};
const toHex = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Builds both palettes from one colour, moving the accent until it is readable everywhere. */
export function paletteFrom(hex: string): { dark: Palette; light: Palette } {
  const [h, s] = toHsl(hex);
  const accent = (glow: string, start: number, step: number) => {
    let l = start;
    while (contrast(toHex(h, s, l), glow) < 5 && l > 0.05 && l < 0.95) l += step;
    return toHex(h, s, l);
  };
  const darkGlow = toHex(h, s * 0.8, 0.17);
  const lightGlow = toHex(h, s * 0.75, 0.91);
  return {
    dark: { bg: toHex(h, s * 0.7, 0.035), glow: darkGlow, accent: accent(darkGlow, 0.66, 0.02), ink: toHex(h, s * 0.5, 0.96) },
    light: { bg: toHex(h, s * 0.6, 0.985), glow: lightGlow, accent: accent(lightGlow, 0.34, -0.02), ink: toHex(h, s * 0.6, 0.08) },
  };
}
