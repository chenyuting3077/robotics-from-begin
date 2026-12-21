/** Connects the sections of the 3DGS overview to their figures. */
import { runStage } from '../../lib/stage';
import { blendFigure, circleFigure, taskFigure, gaussFigure, goalFigure, lookFigure, initFigure, liveFigure, loopFigure, projectionFigure, sfmFigure, shFigure } from './panels';

runStage(
  ['taskPanel', 'goalPanel', 'lookPanel', 'loopPanel', 'sfmPanel', 'initPanel', 'gaussPanel', 'circPanel', 'shPanel', 'projPanel', 'blendPanel', 'fitPanel', 'adcPanel', 'adcPanel'],
  { taskPanel: taskFigure(), goalPanel: goalFigure(), lookPanel: lookFigure(), loopPanel: loopFigure(), sfmPanel: sfmFigure(), initPanel: initFigure(), gaussPanel: gaussFigure(), circPanel: circleFigure(), shPanel: shFigure(), projPanel: projectionFigure(), blendPanel: blendFigure(), fitPanel: liveFigure('fit', false), adcPanel: liveFigure('adc', true) },
  () => {},
  0.35,
  330,
);
