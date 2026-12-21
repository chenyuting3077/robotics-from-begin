/** Trains PPO off the main thread, and sends the progress and the actor's weights after every batch. */
import { trainer } from './ppo';

let run: ReturnType<typeof trainer> | null = null, going = false;
const loop = () => {
  if (!run || !going) return;
  const { done, returns, clipped } = run.next();
  postMessage({ done, returns, clipped, actor: run.agent.actor.w.slice() });
  if (done >= 100_000) going = false;
  setTimeout(loop, 0);
};
onmessage = ({ data }: MessageEvent<{ go: boolean; seed?: number }>) => {
  if (data.seed !== undefined) run = trainer(data.seed);
  const was = going;
  going = data.go;
  if (going && !was) loop();
};
