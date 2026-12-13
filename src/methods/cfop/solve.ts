import type { CubeEngine, CubeState, SolveLimits, SolveResult } from '../../core/types';
import { solveTeachingRoutes } from '../shared/teaching-routes';
import { CFOP_RUNTIME } from './definition';
import { solveCFOPCross } from './cross';
import { solveCFOPF2L } from './f2l';
import {
  solveOLLEdges,
  solveOLLCorners,
  solvePLLCorners,
  solvePLLEdges,
  solveAUF,
} from './last-layer';
export function solveCFOP(
  engine: CubeEngine,
  initial: CubeState,
  limits?: SolveLimits,
): SolveResult {
  return solveTeachingRoutes(engine, initial, CFOP_RUNTIME, limits, [
    [(c) => solveCFOPCross(c, false), solveCFOPCross],
    solveCFOPF2L,
    solveOLLEdges,
    solveOLLCorners,
    solvePLLCorners,
    solvePLLEdges,
    solveAUF,
  ]);
}
