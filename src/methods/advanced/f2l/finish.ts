import type { CubeEngine, ExecutionMetrics, TeachingMove } from '../../../core/types';
import { countTeachingMoves } from '../../../core/move-metrics';
import { combineAdjacentTurns } from '../../shared/connected-actions';
import { previewLastLayer } from '../last-layer';
import type { F2LCandidate } from './candidates';

export type RankedCandidate = F2LCandidate & { nextMetrics: ExecutionMetrics; next?: F2LCandidate };

// With just two pairs left, the existing one-pair lookahead has already found
// the exact last insertion. Compare these endpoints, never a deeper F2L tree.
export function chooseFinish(
  engine: CubeEngine,
  ranked: readonly RankedCandidate[],
  previousMoves: readonly TeachingMove[],
): RankedCandidate {
  const first = ranked[0];
  const comfortable = ranked.filter(
    (c) =>
      c.metrics.quality <= first.metrics.quality &&
      c.nextMetrics.quality <= first.nextMetrics.quality,
  );
  if (comfortable.length === 1) return first;
  const cost = (candidate: RankedCandidate) => {
    const actions = [...candidate.actions, ...(candidate.next?.actions ?? [])];
    const f2l = combineAdjacentTurns([...previousMoves, ...actions.flatMap((a) => a.moves)]);
    const last = previewLastLayer(engine, candidate.next?.after ?? candidate.after);
    const moves = [...f2l, ...last];
    const { faceTurnEquivalents, rotations } = countTeachingMoves(moves);
    return {
      f2l: countTeachingMoves(f2l).faceTurnEquivalents,
      turns: moves.length - rotations,
      faceTurnEquivalents,
      rotations,
    };
  };
  let best = first;
  const baseline = cost(first);
  let score = baseline;
  for (const other of comfortable.slice(1)) {
    const c = cost(other);
    if (
      c.f2l > baseline.f2l ||
      c.rotations > baseline.rotations ||
      c.faceTurnEquivalents > baseline.faceTurnEquivalents
    )
      continue;
    if (c.turns < score.turns || (c.turns === score.turns && c.rotations < score.rotations)) {
      best = other;
      score = c;
    }
  }
  return best;
}
