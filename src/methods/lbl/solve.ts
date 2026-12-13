import { solveTeachingRoutes } from '../shared/teaching-routes';
import { LBL_RUNTIME } from './definition';
import type { CubeEngine, CubeState, SolveLimits, SolveResult } from '../../core/types';
import { solveWhiteCross } from './cross';
import { solveFirstLayer } from './first-layer';
import { solveMiddleLayer } from './middle-layer';
import {
  solveCornerOrientation,
  solveTopCorners,
  solveTopCross,
  solveTopEdges,
} from './last-layer';
export function solveLBL(
  engine: CubeEngine,
  initial: CubeState,
  options?: SolveLimits,
): SolveResult {
  return solveTeachingRoutes(engine, initial, LBL_RUNTIME, options, [
    solveWhiteCross,
    [solveFirstLayer, (c) => solveFirstLayer(c, true)],
    [solveMiddleLayer, (c) => solveMiddleLayer(c, true)],
    solveTopCross,
    solveTopEdges,
    solveTopCorners,
    solveCornerOrientation,
  ]);
}
