/** Trains the agents that the lecture 8 page starts with. Usage: npx esbuild scripts/train-rl.ts --bundle --platform=node --log-level=error | node --input-type=module > src/lectures/rl/agents.json */
import { SETTINGS, save, trainer } from '../src/lectures/rl/ppo';

const EARLY = 10_240, run = trainer(0);
let early;
while (run.done < SETTINGS.total) {
  run.next();
  if (run.done === EARLY) early = save(run.agent);
}
console.log(JSON.stringify({ seed: 0, early: { steps: EARLY, ...early }, trained: { steps: run.done, ...save(run.agent) } }));
