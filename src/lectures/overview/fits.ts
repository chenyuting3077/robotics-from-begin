/** The runs of the 2D fit that the panels show, the same for every reader. */
import { DENSITY, Fit, initialize, seeded } from './splat2d';
import { SIZE, photo, photoColor } from './scene';

/** How many SfM Points each run starts from. */
export const START = { fixed: 150, adc: 40 };
export const PHOTO = photo();

export function startFit(points: number, density: boolean) {
  const r = seeded(1), pts = Array.from({ length: points }, () => [r() * SIZE, r() * SIZE] as [number, number]);
  return new Fit(PHOTO, SIZE, SIZE, initialize(pts, photoColor), density ? DENSITY : null, seeded(2));
}

const texture = (x: number, y: number) => { const a = photoColor(x, y), b = photoColor(x + 1, y), c = photoColor(x, y + 1); return a.reduce((s, v, i) => s + Math.abs(v - b[i]) + Math.abs(v - c[i]), 0); };

/** 150 Gaussians from points SfM could match, on texture and coloured by the photo, or from random ones that, as in the paper's ablation, know no colour and fill 3× the extent. */
export function startFrom(sfm: boolean) {
  const r = seeded(1), pts: [number, number][] = [];
  while (pts.length < START.fixed) {
    const x = r() * SIZE, y = r() * SIZE;
    if (!sfm) pts.push([3 * x - SIZE, 3 * y - SIZE]);
    else if (r() < 0.05 + 4 * texture(x, y)) pts.push([x, y]);
  }
  return new Fit(PHOTO, SIZE, SIZE, initialize(pts, sfm ? photoColor : () => [0.5, 0.5, 0.5]), null, seeded(2));
}
