import opentype from "opentype.js";

const load = (weight) => opentype.loadSync(`node_modules/@fontsource/jost/files/jost-latin-${weight}-normal.woff`);
export const light = load(300), regular = load(400);
export const n = (x) => +x.toFixed(1);

// Draws text as outlines (one path per letter), so it looks the same on every device.
export function text(font, s, x, y, size, spacing = 0, anchor = "middle") {
  const glyphs = [...String(s)].map((c) => font.charToGlyph(c));
  const adv = (g) => (g.advanceWidth / font.unitsPerEm) * size;
  const width = glyphs.reduce((w, g) => w + adv(g), 0) + spacing * (glyphs.length - 1);
  if (anchor === "middle") x -= width / 2;
  if (anchor === "end") x -= width;
  return glyphs.map((g) => {
    const d = g.getPath(x, y, size).toPathData(1);
    x += adv(g) + spacing;
    return d;
  }).filter(Boolean);
}
