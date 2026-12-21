/** Fits the 2D Gaussians that section 1 of the 3DGS overview starts with. Usage: npx esbuild scripts/fit-splats.ts --bundle --platform=node --log-level=error | node --input-type=module > src/lectures/overview/fitted.json */
import { START, startFit } from '../src/lectures/overview/fits';

const fit = startFit(START.adc, true);
while (fit.done < 2000) fit.step();
console.log(JSON.stringify({ steps: fit.done, loss: +fit.loss.toFixed(5), gaussians: fit.gs.map(g => Array.from(g.p, x => +x.toFixed(4))) }));
