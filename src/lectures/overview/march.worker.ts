/** Draws the house as NeRF does, along every ray, off the main thread so the other images keep moving meanwhile. */
import { house, march, type Camera, type V3 } from './splat3d';

const HOUSE = house();
self.onmessage = (e: MessageEvent<{ cam: Camera; samples: number; sky: V3; key: string }>) => {
  const { cam, samples, sky, key } = e.data, t = performance.now(), img = march(HOUSE, cam, samples, sky);
  self.postMessage({ img, key, ms: performance.now() - t }, { transfer: [img.buffer] });
};
