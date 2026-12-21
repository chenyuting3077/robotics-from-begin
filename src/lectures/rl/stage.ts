/** Connects the sections of the RL lecture to their figures. */
import { input } from '../../lib/dom';
import { runStage } from '../../lib/stage';
import { advantageFigure, archFigure, clipFigure, compareFigure, discountFigure, goalFigure, lengthFigure, playFigure, policyFigure, ruleFigure } from './panels';
import { trainFigure } from './trainPanel';

const NO_CLIP = '0', COURSE_CLIP = '3';
runStage(
  ['goalPanel', 'playPanel', 'discountPanel', 'rulePanel', 'policyPanel', 'advantagePanel', 'clipPanel', 'clipPanel', 'archPanel', 'trainPanel', 'lengthPanel', 'comparePanel'],
  { goalPanel: goalFigure(), playPanel: playFigure(), discountPanel: discountFigure(), rulePanel: ruleFigure(), policyPanel: policyFigure(), advantagePanel: advantageFigure(), clipPanel: clipFigure(), archPanel: archFigure(), trainPanel: trainFigure(), lengthPanel: lengthFigure(), comparePanel: compareFigure() },
  n => {
    if (n === 7) input('clip').value = NO_CLIP;
    if (n === 8) input('clip').value = COURSE_CLIP;
  },
);
