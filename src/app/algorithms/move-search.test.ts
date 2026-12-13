import { expect, it } from 'vitest';
import { matchMoves } from './move-search';
import { parseRoute } from '../routes';

const variants = [
  { id: 'a', caseId: 'one', moves: ['R', "U'", 'L'] },
  { id: 'b', caseId: 'one', moves: ['U', 'R', 'U', "R'", 'F'] },
  { id: 'c', caseId: 'two', moves: ['R', 'U2', 'L'] },
  { id: 'd', caseId: 'three', moves: ['Rw', 'U', "Rw'", 'M2'] },
] as const;

it('matches consecutive whole turns in any variant and locates the hit', () => {
  const hits = matchMoves('(R U R′)', variants)!;
  expect([...hits.keys()]).toEqual(['one']);
  expect(hits.get('one')).toMatchObject({ variant: variants[1], start: 1, length: 3 });
  expect(matchMoves('R U', variants)?.size).toBe(1);
  expect(matchMoves('R L', variants)?.size).toBe(0);
  expect(matchMoves('R U’', variants)?.get('one')?.variant.id).toBe('a');
  expect(matchMoves('r U rw', variants)).toBeUndefined();
  expect(matchMoves("r U Rw' M2", variants)?.get('three')?.variant.id).toBe('d');
});

it('preserves case-name and family searches, including single letters', () => {
  for (const word of ['OLL 27', 'U perm', 'F2L', 'Pi3', 'H', 'Sune', '']) {
    expect(matchMoves(word, variants)).toBeUndefined();
  }
});

it('deep links to a matching alternate without disturbing ordinary case URLs', () => {
  expect(parseRoute('#/algorithms/oll-27?variant=oll-27-b')).toEqual({
    kind: 'algorithm',
    caseId: 'oll-27',
    variantId: 'oll-27-b',
  });
  expect(parseRoute('#/algorithms/oll-27')).toEqual({ kind: 'algorithm', caseId: 'oll-27' });
  expect(parseRoute('#/algorithms/oll-27?variant=x&variant=y')).toEqual({ kind: 'not-found' });
});
