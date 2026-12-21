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
