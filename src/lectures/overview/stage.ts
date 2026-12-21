/** Connects the sections of the 3DGS overview to their figures. */
import { runStage } from '../../lib/stage';
import { blendFigure, circleFigure, taskFigure, gaussFigure, goalFigure, initFigure, liveFigure, loopFigure, projectionFigure, sfmFigure, shFigure } from './panels';

runStage(
  ['taskPanel', 'loopPanel', 'sfmPanel', 'initPanel', 'gaussPanel', 'circPanel', 'shPanel', 'projPanel', 'blendPanel', 'goalPanel', 'fitPanel', 'adcPanel', 'adcPanel'],
  { taskPanel: taskFigure(), goalPanel: goalFigure(), loopPanel: loopFigure(), sfmPanel: sfmFigure(), initPanel: initFigure(), gaussPanel: gaussFigure(), circPanel: circleFigure(), shPanel: shFigure(), projPanel: projectionFigure(), blendPanel: blendFigure(), fitPanel: liveFigure('fit', false), adcPanel: liveFigure('adc', true) },
  () => {},
);
