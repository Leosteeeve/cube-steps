// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createCubeEngine } from '../core/cube';
import { solveLBL } from '../methods/lbl/solve';
import { CubePlayer } from './CubePlayer';
import { SolveTurnCue } from './SolveTurnCue';
import { createCubingAdapter } from './cubing-adapter';
import { flattenTrace } from '../methods/shared/trace';
vi.mock('./cubing-adapter', () => ({ createCubingAdapter: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('names the physical axis for half-turn regrips', () => {
  const view = render(<SolveTurnCue move="x2" />);
  expect(screen.getByText(/half turn about the left–right axis/i)).toBeVisible();
  view.rerender(<SolveTurnCue move="z2" />);
  expect(screen.getByText(/half turn about the front–back axis/i)).toBeVisible();
});
it('keeps the numbered move, center color and stage in sync when following a physical cube', async () => {
  const engine = await createCubeEngine();
  const moves = ['R', 'U2', "F'"] as const;
  const result = solveLBL(engine, engine.apply(engine.solved(), moves));
  if (!result.ok) throw Error(result.message);
  const flat = flattenTrace(result.trace);
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const frame = vi.fn();
  const changed = vi.fn();
  vi.stubGlobal('requestAnimationFrame', frame);
  vi.mocked(createCubingAdapter).mockRejectedValue(Error('2D only'));
  render(
    <CubePlayer
      engine={engine}
      onStageChange={changed}
      session={{ input: { kind: 'scramble', moves: [...moves] }, trace: result.trace }}
    />,
  );
  await screen.findByRole('alert');
  const show = screen.getByRole('button', { name: 'Show one move' });
  const stage = screen.getByRole('combobox', { name: 'Jump to stage' });
  const slider = screen.getByLabelText('Move position');
  const list = screen.getByRole('list', { name: 'Nearby moves' });
  expect(stage).toHaveValue('white-cross');
  expect(screen.getByLabelText('Turn to follow')).toHaveTextContent('Next move 1');
  fireEvent.click(show);
  expect(frame).not.toHaveBeenCalled();
  expect(slider).toHaveValue('1');
  expect(within(list).getAllByRole('button')[0]).toHaveAttribute('data-completed');
  expect(within(list).getAllByRole('button')[1]).toHaveAttribute('aria-current', 'step');
  const index = flat.moves.findIndex((move, i) => i > 0 && /^[UDFBLR]/.test(move));
  const face = flat.moves[index][0] as 'U' | 'D' | 'F' | 'B' | 'L' | 'R';
  fireEvent.change(slider, { target: { value: index } });
  const centers = engine.observe(
    engine.apply(result.trace.initial, flat.moves.slice(0, index)),
  ).centers;
  expect(screen.getByLabelText('Turn to follow')).toHaveTextContent(centers[face] + ' center');
  fireEvent.change(stage, { target: { value: 'first-layer' } });
  expect(slider).toHaveValue(String(flat.stages[1].start));
  expect(changed).toHaveBeenLastCalledWith('first-layer');
  fireEvent.change(slider, { target: { value: flat.moves.length } });
  expect(show).toBeDisabled();
  expect(screen.getByLabelText('Turn to follow')).toHaveTextContent('All moves complete');
});
it('keeps verified 2D stepping available when 3D initialization never finishes', async () => {
  const engine = await createCubeEngine();
  const moves = ['R'] as const;
  const result = solveLBL(engine, engine.apply(engine.solved(), moves));
  if (!result.ok) throw Error(result.message);
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.mocked(createCubingAdapter).mockImplementation(() => new Promise(() => {}));
  render(
    <CubePlayer
      engine={engine}
      session={{ input: { kind: 'scramble', moves: [...moves] }, trace: result.trace }}
    />,
  );
  await act(async () => {
    vi.advanceTimersByTime(8001);
  });
  expect(screen.queryByRole('img', { name: /Six-face view/ })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Next move' })).toBeEnabled();
});
it('shows an initialization error without crashing or waiting forever for invalid provenance', async () => {
  const engine = await createCubeEngine(),
    result = solveLBL(engine, engine.apply(engine.solved(), ['R']));
  if (!result.ok) throw new Error(result.message);
  render(
    <CubePlayer
      engine={engine}
      session={{ input: { kind: 'scramble', moves: [] }, trace: result.trace }}
    />,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('initial input does not match');
  expect(screen.queryByText('Preparing the cube…')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
});
