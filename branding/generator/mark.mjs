// Cloud 9 logo — the C9 monogram (Bauhaus). Single source of truth for every icon:
// change colours or geometry here, then run `npm run icons`.
// All geometry is in a 1024×1024 icon space.
export const PAL = {
  light:  {bg:'#F1EADB', c:'#1F4FA8', r:'#D93A2B', s:'#151515'},
  dark:   {bg:'#151515', c:'#3A6FD8', r:'#E5483A', s:'#F1EADB'},
  blue:   {bg:'#1F4FA8', c:'#F1EADB', r:'#F2B21F', s:'#F1EADB'},
  red:    {bg:'#D93A2B', c:'#F1EADB', r:'#151515', s:'#F2B21F'},
  yellow: {bg:'#F2B21F', c:'#1F4FA8', r:'#D93A2B', s:'#151515'},
};
// C: three quarters of a ring (centre 452,508; mid-radius 213; width 98), open to the right (±40°)
export const C_PATH = 'M 615.17 371.09 A 213 213 0 1 0 615.17 644.91';
export const RING = {cx:692, cy:448, r:86, w:80};      // bowl of the 9 (outer 126, inner 46)
export const STEM = {x:758, y:448, w:60, h:330};        // stem of the 9

export function mark(p){
  return `<path d="${C_PATH}" fill="none" stroke="${p.c}" stroke-width="98"/>`
    + `<circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r}" fill="none" stroke="${p.r}" stroke-width="${RING.w}"/>`
    + `<rect x="${STEM.x}" y="${STEM.y}" width="${STEM.w}" height="${STEM.h}" fill="${p.s}"/>`;
}
// one-colour version: a thin gap keeps the 9 apart from the C
export function monoMark(color='#FFFFFF', id='m'){
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-512" y="-512" width="2048" height="2048">`
    + `<path d="${C_PATH}" fill="none" stroke="#fff" stroke-width="98"/>`
    + `<circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r + RING.w/2 + 18}" fill="#000"/>`
    + `<circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r}" fill="none" stroke="#fff" stroke-width="${RING.w}"/>`
    + `<rect x="${STEM.x}" y="${STEM.y}" width="${STEM.w}" height="${STEM.h}" fill="#fff"/></mask>`
    + `<rect x="-512" y="-512" width="2048" height="2048" fill="${color}" mask="url(#${id})"/>`;
}
const svg = (vb, size, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}">${body}</svg>\n`;
const scaled = (k, body) => `<g transform="translate(512 512) scale(${k}) translate(-512 -512)">${body}</g>`;

export const icon      = (p, k=1)  => svg('0 0 1024 1024', 1024, `<rect width="1024" height="1024" fill="${p.bg}"/>` + scaled(k, mark(p)));
export const legacySq  = (p)       => svg('0 0 1024 1024', 1024, `<rect x="40" y="40" width="944" height="944" rx="200" fill="${p.bg}"/>` + scaled(.86, mark(p)));
export const legacyRnd = (p)       => svg('0 0 1024 1024', 1024, `<circle cx="512" cy="512" r="472" fill="${p.bg}"/>` + scaled(.86, mark(p)));
// Android adaptive layers: 108dp canvas, of which the middle 72dp is the visible icon
export const fg        = (p)       => svg('-256 -256 1536 1536', 1536, mark(p));
export const mono      = ()        => svg('-256 -256 1536 1536', 1536, monoMark('#FFFFFF'));
export const monoIcon  = ()        => svg('0 0 1024 1024', 1024, monoMark('#000000'));
