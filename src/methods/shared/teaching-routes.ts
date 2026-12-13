import type { CubeEngine, CubeState, SolveLimits, SolveResult, SolveTrace } from '../../core/types';
import { countTeachingMoves } from '../../core/move-metrics';
import type { MethodRuntime, StageResult } from '../contracts';
import { compactTeachingTrace } from './compact-trace';
import { combineAdjacentTurns } from './connected-actions';
import { createMethodTrace, RuleError, type TraceBuilder } from './trace';
import { verifyTrace } from './verification';

type Rule = (context: { engine: CubeEngine; trace: TraceBuilder }) => StageResult;
// A pair is [standard rule, alternate rule]. Compare two complete teaching
// routes, never a tree of choices or a mixture of their stage endpoints.
type StageRule = Rule | [Rule, Rule];

function cost(trace: SolveTrace) {
  // Match the player's compaction boundaries. A slice counts twice in the
  // site's metric but only once in a written sequence.
  const moves = trace.stages.flatMap((stage) =>
    combineAdjacentTurns(stage.actions.flatMap((action) => action.moves)),
  );
  const { faceTurnEquivalents, rotations } = countTeachingMoves(moves);
  return { turns: moves.length - rotations, faceTurnEquivalents, rotations };
}

export function solveTeachingRoutes(
  engine: CubeEngine,
  initial: CubeState,
  runtime: MethodRuntime,
  limits: SolveLimits | undefined,
  rules: StageRule[],
): SolveResult {
  const plan = (route: 0 | 1): SolveResult => {
    const trace = createMethodTrace(engine, initial, runtime, limits);
    try {
      for (const [index, stage] of rules.entries()) {
        trace.beginStage(runtime.presentation.stages[index].id);
        const rule = Array.isArray(stage) ? stage[route] : stage;
        const result = rule({ engine, trace });
        if (!result.ok) return result;
        trace.endStage();
      }
      return { ok: true, trace: trace.finish() };
    } catch (error) {
      if (error instanceof RuleError)
        return { ok: false, code: error.code, stageId: error.stageId, message: error.message };
      return {
        ok: false,
        code: 'verification',
        stageId: trace.stageId,
        message: error instanceof Error ? error.message : 'Unexpected teaching rule failure.',
      };
    }
  };
  const standard = plan(0);
  if (!standard.ok && standard.code !== 'budget') return standard;
  let selected = standard;
  if (
    !standard.ok ||
    rules.some((rule, i) => Array.isArray(rule) && standard.trace.stages[i].actions.length)
  ) {
    const alternative = plan(1);
    if (!alternative.ok && alternative.code !== 'budget') return alternative;
    if (alternative.ok && standard.ok) {
      const a = cost(standard.trace),
        b = cost(alternative.trace);
      // A regrip still takes a step in the player. Keep both the literal
      // sequence and the slice-weighted cost within the original route.
      const extraRegrips = Math.max(0, b.rotations - a.rotations);
      if (
        b.turns < a.turns &&
        b.turns + extraRegrips <= a.turns &&
        b.faceTurnEquivalents + extraRegrips <= a.faceTurnEquivalents
      )
        selected = alternative;
    } else if (alternative.ok) selected = alternative;
  }
  if (!selected.ok) return selected;
  try {
    // Verify all original actions before compacting, then replay the displayed route.
    const trace = compactTeachingTrace(engine, selected.trace, runtime);
    verifyTrace(engine, trace, runtime);
    return { ok: true, trace };
  } catch (error) {
    return {
      ok: false,
      code: error instanceof RuleError ? error.code : 'verification',
      stageId: error instanceof RuleError ? error.stageId : runtime.presentation.stages[0].id,
      message: error instanceof Error ? error.message : 'Unexpected verification failure.',
    };
  }
}
