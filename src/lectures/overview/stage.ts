/** Connects the sections of the 3DGS overview to their figures. */
import { runStage } from '../../lib/stage';
import { blendFigure, gaussFigure, goalFigure, liveFigure, projectionFigure, sfmFigure } from './panels';

runStage(
  ['goalPanel', 'sfmPanel', 'gaussPanel', 'projPanel', 'blendPanel', 'fitPanel', 'adcPanel', 'adcPanel'],
  { goalPanel: goalFigure(), sfmPanel: sfmFigure(), gaussPanel: gaussFigure(), projPanel: projectionFigure(), blendPanel: blendFigure(), fitPanel: liveFigure('fit', false), adcPanel: liveFigure('adc', true) },
  () => {},
);
