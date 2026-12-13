import { beforeAll, expect, it } from 'vitest';
import { seededScramble } from '../../../tests/fixtures/lbl-cases';
import { createCubeEngine } from '../../core/cube';
import { countTeachingMoves } from '../../core/move-metrics';
import type { CubeEngine } from '../../core/types';
import { solveLBL } from '../lbl/solve';
import { solveCFOP } from '../cfop/solve';
import { flattenTrace } from './trace';

let engine: CubeEngine;
beforeAll(async () => {
  engine = await createCubeEngine();
});

// Baseline counts include regrips. Some shorter alternatives need more
// whole-cube rotations than the number of turns they actually save.
it.each([
  ['lbl', 986, 185],
  ['cfop', 149, 109],
  ['cfop', 338, 115],
  ['cfop', 519, 105],
  ['cfop', 521, 106],
  ['cfop', 777, 117],
  ['cfop', 852, 100],
] as const)(
  'keeps %s seed %i within %i physical steps even with regrips',
  (method, seed, maximum) => {
    const initial = engine.apply(engine.solved(), seededScramble(seed));
    const solve = method === 'lbl' ? solveLBL : solveCFOP;
    const result = solve(engine, initial);
    if (!result.ok) throw new Error(result.message);
    const { moves } = flattenTrace(result.trace);
    const { faceTurnEquivalents, rotations } = countTeachingMoves(moves);
    expect(engine.isSolved(engine.apply(initial, moves))).toBe(true);
    expect(moves.length).toBeLessThanOrEqual(maximum);
    expect(faceTurnEquivalents + rotations).toBeLessThanOrEqual(maximum);
  },
);
