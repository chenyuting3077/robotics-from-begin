/** Connects the sections of the 3DGS overview to their figures. */
import { runStage } from '../../lib/stage';
import { blendFigure, gaussFigure, goalFigure, liveFigure, projectionFigure, sfmFigure, shFigure } from './panels';

runStage(
  ['goalPanel', 'loopPanel', 'sfmPanel', 'gaussPanel', 'shPanel', 'projPanel', 'blendPanel', 'fitPanel', 'adcPanel', 'adcPanel'],
  { goalPanel: goalFigure(), loopPanel: () => {}, sfmPanel: sfmFigure(), gaussPanel: gaussFigure(), shPanel: shFigure(), projPanel: projectionFigure(), blendPanel: blendFigure(), fitPanel: liveFigure('fit', false), adcPanel: liveFigure('adc', true) },
  () => {},
);
