// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createCubeEngine } from '../core/cube';
import { solveCFOP } from '../methods/cfop/solve';
import { CFOP_ALGORITHMS } from '../methods/cfop/catalog';
import { invertTeachingMoves } from '../core/teaching-moves';
import { stateToFacelets } from '../core/facelets';
import { flattenTrace } from '../methods/shared/trace';
import { CubePlayer } from './CubePlayer';
import { createCubingAdapter } from './cubing-adapter';
import { seededScramble } from '../../tests/fixtures/lbl-cases';
import type { CFOPStageId, SolveSession } from '../core/types';
vi.mock('./cubing-adapter', () => ({ createCubingAdapter: vi.fn() }));
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.mocked(createCubingAdapter).mockRejectedValue(
    new Error('3D unavailable; textual steps remain usable.'),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it.each(['cfop-cross', 'cfop-f2l'] as CFOPStageId[])(
  'positions a replacement session at %s when the renderer rejects immediately',
  async (firstStage) => {
    const engine = await createCubeEngine();
    const sessions: SolveSession[] = [1, 2].map((seed) => {
      const moves = seededScramble(seed);
      const result = solveCFOP(engine, engine.apply(engine.solved(), moves));
      if (!result.ok) throw new Error(result.message);
      return { input: { kind: 'scramble', moves }, trace: result.trace };
    });
    const view = render(<CubePlayer engine={engine} session={sessions[0]} stage={firstStage} />);
    await screen.findByRole('alert');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next move' })).toBeEnabled());
    view.rerender(<CubePlayer engine={engine} session={sessions[1]} stage="cfop-f2l" />);
    const start = flattenTrace(sessions[1].trace).stages.find(
      (stage) => stage.id === 'cfop-f2l',
    )!.start;
    await waitFor(() => expect(screen.getByLabelText('Move position')).toHaveValue(String(start)));
    expect(screen.getByRole('heading', { name: 'First two layers' })).toBeVisible();
    expect(screen.getByRole('heading', { name: /Pair \d of 4/ })).toBeVisible();
  },
);
it('shows CFOP pair targets, progress and the actual named maneuver', async () => {
  const engine = await createCubeEngine(),
    result = solveCFOP(engine, engine.apply(engine.solved(), seededScramble(1)));
  if (!result.ok) throw new Error(result.message);
  const range = flattenTrace(result.trace).actions.find((a) => a.action.pair?.phase === 'insert')!;
  render(
    <CubePlayer
      engine={engine}
      session={{ input: { kind: 'scramble', moves: seededScramble(1) }, trace: result.trace }}
    />,
  );
  await screen.findByRole('alert');
  fireEvent.change(screen.getByLabelText('Move position'), { target: { value: range.start } });
  expect(screen.getByText('3 × 3 · Beginner CFOP')).toBeVisible();
  expect(screen.getByText(`Pair ${range.action.pair!.ordinal} of 4 · Insert`)).toBeVisible();
  expect(screen.getByText(CFOP_ALGORITHMS[range.action.algorithmId!].name)).toBeVisible();
  expect(screen.getByLabelText('Current turn')).toHaveTextContent(range.action.moves[0]);
  for (const name of ['Previous move', 'Next move', /Replay formula/])
    expect(screen.getByRole('button', { name })).toBeVisible();
  expect(screen.getByLabelText('Playback speed')).toBeVisible();
  expect(screen.getByLabelText('Highlight target pieces')).toBeVisible();
});
it('leaves the cube untouched when continuing past an already complete stage', async () => {
  const engine = await createCubeEngine();
  const initial = engine.apply(engine.solved(), [
    'x2',
    ...invertTeachingMoves(CFOP_ALGORITHMS['pll-h'].moves),
    'x2',
  ]);
  const result = solveCFOP(engine, initial);
  if (!result.ok) throw new Error(result.message);
  const flat = flattenTrace(result.trace);
  const skipped = flat.stages.find(
    (stage) => stage.start === stage.end && stage.end < flat.moves.length,
  )!;
  render(
    <CubePlayer
      engine={engine}
      stage={skipped.id}
      session={{
        input: { kind: 'facelets', facelets: stateToFacelets(initial) },
        trace: result.trace,
      }}
    />,
  );
  await screen.findByRole('alert');
  const show = screen.getByRole('button', { name: 'Show one move' });
  expect(show).toBeDisabled();
  const player = screen.getByRole('region', { name: 'Cube player' });
  const before = player.getAttribute('data-boundary-state');
  fireEvent.click(screen.getByRole('button', { name: /^Continue to / }));
  expect(show).toBeEnabled();
  expect(screen.getByLabelText('Move position')).toHaveValue(String(skipped.start));
  expect(player).toHaveAttribute('data-boundary-state', before!);
  expect(screen.getByLabelText('Current turn')).toHaveTextContent(flat.moves[skipped.start]);
});
it.each(['oll-edge-dot', 'pll-h', 'pll-z'])(
  'shows the formula and its specific notation or segments: %s',
  async (id) => {
    const engine = await createCubeEngine(),
      initial = engine.apply(engine.solved(), [
        'x2',
        ...invertTeachingMoves(CFOP_ALGORITHMS[id].moves),
        'x2',
      ]);
    const result = solveCFOP(engine, initial);
    if (!result.ok) throw new Error(result.message);
    const range = flattenTrace(result.trace).actions.find((a) => a.action.algorithmId === id)!;
    render(
      <CubePlayer
        engine={engine}
        session={{
          input: { kind: 'facelets', facelets: stateToFacelets(initial) },
          trace: result.trace,
        }}
      />,
    );
    await screen.findByRole('alert');
    fireEvent.change(screen.getByLabelText('Move position'), { target: { value: range.start } });
    expect(screen.getByText(CFOP_ALGORITHMS[id].name)).toBeVisible();
    if (id === 'oll-edge-dot') {
      expect(screen.getByText('Segment: Make an L')).toBeVisible();
      fireEvent.change(screen.getByLabelText('Move position'), {
        target: { value: range.start + 6 },
      });
      expect(screen.getByText('Segment: Align the L')).toBeVisible();
    } else expect(screen.getByText(/M turns the middle slice/)).toBeVisible();
  },
);
