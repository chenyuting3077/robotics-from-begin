/** Draws the figures of the 3DGS overview that are on screen. */
import { runFigures } from '../../lib/figures';
import { blendFigure, circleFigure, gaussFigure, goalFigure, initFigure, liveFigure, loopFigure, projectionFigure, sfmFigure, shFigure } from './panels';

runFigures({
  goalPanel: goalFigure(), loopPanel: loopFigure(), sfmPanel: sfmFigure(), initPanel: initFigure(), gaussPanel: gaussFigure(), circPanel: circleFigure(),
  shPanel: shFigure(), projPanel: projectionFigure(), blendPanel: blendFigure(), fitPanel: liveFigure('fit', false), adcPanel: liveFigure('adc', true),
});
