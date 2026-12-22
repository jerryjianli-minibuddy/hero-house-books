// The child seen from the front, faces for food and animals, and hands: shared by the daytime story books.
import { SKIN, at, circ, el, line, p, rect } from './kit.mjs';

export const INK = '#3a2430', cut = 'filter="url(#cut2)"';

/* ---- faces: x,y is the middle of the eyes ---- */
export function face(x, y, k, o = {}) { const { look = [0, 0], mood = 'worry', shut, ink = INK } = o; let s = '';
  for (const d of [-26, 26]) s += shut ? line(`M${d - 13} 2q13 ${shut === 'happy' ? -14 : 10} 26 0`, ink, 6) : el(d, 0, 18, 21, '#fff') + circ(d + look[0] * 8, look[1] * 9, 9.5, ink) + circ(d + look[0] * 8 + 3, look[1] * 9 - 4, 3, '#fff');
  if (mood === 'worry' || mood === 'oh' || mood === 'grit') s += line('M-46 -26L-18 -36M46 -26L18 -36', ink, 6);
  s += { worry: line('M-20 42q7 -11 13 0t13 0t13 0', ink, 5.5), oh: el(0, 42, 10, 13, '#7a2d2d'), smile: line('M-19 34Q0 54 19 34', ink, 6), grin: p('M-24 32H24Q20 62 0 62T-24 32z', '#7a2d2d') + p('M-15 54Q0 44 15 54Q8 62 0 62T-15 54z', '#e8745a'), flat: line('M-14 42H14', ink, 6),
    grit: rect(-22, 32, 44, 18, '#fff', 6, `stroke="${ink}" stroke-width="5"`) + line('M-7 32v18M7 32v18', ink, 4) }[mood] || '';
  if (o.sweat) s += p('M62 -44q-12 20 0 24q12 -4 0 -24zM-66 -30q-9 15 0 18q9 -3 0 -18z', '#8cc8ea');
  if (o.blush) s += el(-46, 26, 12, 8, '#ff7f6b', 'opacity=".5"') + el(46, 26, 12, 8, '#ff7f6b', 'opacity=".5"');
  return at(x, y, k, s); }
/* ---- the child, from the front; origin = chin ---- */
export const skinHead = S => p('M-24 -24h48v52q-24 18 -48 0z', S[1]) + el(-92, -74, 17, 21, S[0]) + el(92, -74, 17, 21, S[0]) + p('M-92 -92C-92 -170 -54 -192 0 -192S92 -170 92 -92C92 -26 52 4 0 4S-92 -26 -92 -92z', S[0]);
export function feat(S, o = {}) { const { look = [0, 0], mouth = 'smile', shut, brow } = o, c = '#241a2c', dark = S[0] === SKIN.deep[0], M = dark ? '#260a0d' : '#6b2424', ML = dark ? '#260a0d' : '#5a2a2a'; let s = el(-56, -46, 17, 11, '#e8705f', 'opacity=".42"') + el(56, -46, 17, 11, '#e8705f', 'opacity=".42"') + line('M-4 -60q5 4 9 0', S[1], 4.5);
  for (const d of [-37, 37]) s += shut ? line(`M${d - 13} -78q13 11 26 0`, c, 5.5) : el(d, -80, 15, o.wide ? 19 : 16, '#fff') + circ(d + look[0] * 6, -80 + look[1] * 6, 9.5, c) + circ(d + look[0] * 6 + 3, -83 + look[1] * 6, 3, '#fff');
  if (brow) s += line({ worry: 'M-54 -104L-26 -112M54 -104L26 -112', up: 'M-54 -114Q-38 -124 -22 -116M54 -114Q38 -124 22 -116', down: 'M-54 -112L-24 -102M54 -112L24 -102' }[brow], dark ? '#150d14' : '#2a1f2f', 5, 'opacity=".8"');
  return s + ({ smile: line('M-16 -36Q0 -22 16 -36', ML, 5), flat: line('M-13 -32H13', ML, 5), side: line('M-12 -30Q2 -36 16 -31', ML, 5), oh: el(0, -30, 9, 11, M), no: line('M-18 -26Q0 -40 18 -26', ML, 5.5), hello: p('M-12 -38H12Q10 -20 0 -20T-12 -38z', M), grin: p('M-26 -42H26Q22 -10 0 -10T-26 -42z', M) + p('M-15 -18Q0 -28 15 -18Q8 -10 0 -10T-15 -18z', '#e8745a'),
    tongue: p('M-14 -36H14Q12 -24 0 -24T-14 -36z', M) + p('M-9 -32H9V-4Q9 6 0 6T-9 -4z', '#f07f78') + line('M0 -28V-8', '#c9545a', 3), chew: line('M-14 -30q7 -8 14 0t14 0', ML, 5) + el(60, -40, 24, 21, S[0]) + line('M44 -56q26 -6 36 12', S[1], 5, 'opacity=".7"') }[mouth] || ''); }
export const hand = (S, x, y, r = 0, k = 1, fist) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${(fist ? '' : [[-20, -30, -14], [-7, -38, -4], [8, -38, 5], [21, -30, 14]].map(([a, b, q]) => rect(a - 8, b - 6, 16, 40, S[0], 8, `transform="rotate(${q} ${a} ${b})"`)).join('')) + p('M-28 -14Q-30 -32 0 -32T28 -14Q32 26 0 28T-28 -14z', S[0]) + el(-30, 0, 9, 17, S[0], 'transform="rotate(24 -30 0)"') + (fist ? line('M-12 -28v14M2 -30v15M15 -27v13', S[1], 4) : '')}</g>`;
export const point = (S, x, y, r, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${rect(-10, -92, 21, 84, S[0], 10) + p('M-9 -84h19v-4q-2 -5 -9 -5t-10 5z', '#fff', 'opacity=".35"') + p('M-30 -14Q-32 -34 0 -34T34 -14Q38 34 2 36T-30 -14z', S[0]) + line('M12 -28v20M24 -22v18', S[1], 4)}</g>`;
