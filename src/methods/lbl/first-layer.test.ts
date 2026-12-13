import { beforeAll, expect, it, vi } from 'vitest';
import { createCubeEngine } from '../../core/cube';
import type { CubeEngine } from '../../core/types';
import { checkStage } from './stages';
import { firstStages } from '../../../tests/helpers/stages';
import { seededScramble } from '../../../tests/fixtures/lbl-cases';
import { replayMatchesRecordedStates } from '../../../tests/helpers/trace';
let engine: CubeEngine;
beforeAll(async () => {
  engine = await createCubeEngine();
});
it('does not simulate empty turns when checking corners or the holding frame', () => {
  const initial = engine.apply(engine.solved(), ['x2', 'R', 'U', "R'", "U'"]);
  const apply = vi.spyOn(engine, 'apply');
  try {
    const trace = firstStages(engine, initial, 2);
    expect(checkStage(engine, trace.final, 'first-layer')).toBe(true);
    expect(apply.mock.calls.every(([, moves]) => moves.length > 0)).toBe(true);
  } finally {
    apply.mockRestore();
  }
});
it('inserts twisted and trapped corners while restoring the white cross', () => {
  const rules = new Set<string>();
  for (let seed = 1; seed <= 100; seed++) {
    const trace = firstStages(engine, engine.apply(engine.solved(), seededScramble(seed)), 2);
    expect(checkStage(engine, trace.final, 'first-layer'), `seed ${seed}`).toBe(true);
    expect(replayMatchesRecordedStates(engine, trace)).toBe(true);
    trace.stages[1].actions.forEach((a) => rules.add(a.ruleId));
  }
  expect(rules.has('corner-eject')).toBe(true);
  expect(rules.has('corner-insert')).toBe(true);
  expect(firstStages(engine, engine.solved(), 2).stages.every((s) => s.status === 'skipped')).toBe(
    true,
  );
});
