import { normalizeTeachingAlgorithm } from '../../core/teaching-moves';
import type { TeachingMove } from '../../core/types';

type Formula = { id: string; caseId: string; moves: readonly TeachingMove[] };
export type MoveMatch = { variant: Formula; start: number; length: number };

// A single letter can be a case name (H, U, ...). Only a sequence takes over text search.
export function matchMoves(search: string, variants: readonly Formula[]) {
  const text = search.replace(/[’′]/g, "'").replace(/[()]/g, ' ').trim();
  if (!/\s/.test(text)) return;
  let turns: TeachingMove[];
  try {
    turns = normalizeTeachingAlgorithm(text);
  } catch {
    return;
  }
  const matches = new Map<string, MoveMatch>();
  for (const variant of variants) {
    if (matches.has(variant.caseId)) continue;
    const start = variant.moves.findIndex((_, i, moves) =>
      turns.every((turn, j) => moves[i + j] === turn),
    );
    if (start !== -1) matches.set(variant.caseId, { variant, start, length: turns.length });
  }
  return matches;
}
