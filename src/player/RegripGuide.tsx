import type { CubeEngine, CubeState, TraceAction } from '../core/types';
import { CUBE_COLORS } from '../ui/cube-colors';
export function RegripGuide({
  engine,
  boundaryState,
  action,
  moving,
  sliceMethod = false,
  compact = false,
  nextRotation,
}: {
  engine: CubeEngine;
  boundaryState: CubeState;
  action?: TraceAction;
  moving: boolean;
  sliceMethod?: boolean;
  compact?: boolean;
  nextRotation?: CubeState;
}) {
  const now = engine.observe(boundaryState).centers;
  // One action can contain several rotations, e.g. the opening Roux x2 y.
  const destinationState = compact
    ? nextRotation
    : action?.kind === 'regrip' ||
        (action?.kind === 'joined' && action.moves.every((m) => /^[xyz]/.test(m)))
      ? action.after
      : undefined;
  const destination = destinationState && engine.observe(destinationState).centers;
  const pairColors = action?.pair
    ? Object.values(
        engine.observe(boundaryState).corners.find((p) => p.id === action.pair!.cornerId)!.stickers,
      )
    : [];
  const workingSlot =
    destination && pairColors.length
      ? ['FR', 'FL', 'BR', 'BL'].find((slot) =>
          [...slot].every((face) =>
            pairColors.includes(destination[face as 'F' | 'R' | 'B' | 'L']),
          ),
        )
      : undefined;
  const hasInternalRotation =
    !destination &&
    (action?.kind === 'algorithm' || action?.kind === 'joined') &&
    action.moves.some((m) => /^[xyz]/.test(m));
  const hasLayerTurn = action?.moves.some((m) => /w|^[MES]/.test(m));
  function colors(centers: typeof now) {
    return (
      <>
        {compact && <i aria-hidden="true" style={{ backgroundColor: CUBE_COLORS[centers.U] }} />}
        {centers.U} up ·{' '}
        {compact && <i aria-hidden="true" style={{ backgroundColor: CUBE_COLORS[centers.F] }} />}
        {centers.F} front
      </>
    );
  }
  return (
    <section className="regrip-guide" aria-label="Holding guide">
      <p
        aria-label={sliceMethod ? 'Current centers' : 'Current holding'}
        data-front-color={now.F}
        data-up-color={now.U}
      >
        <strong>
          {moving && compact
            ? 'Before move:'
            : sliceMethod
              ? 'Centers now:'
              : compact
                ? 'Holding:'
                : 'Holding now:'}
        </strong>{' '}
        {colors(now)}
      </p>
      {moving && !compact && <small>Showing the last completed move while the cube turns.</small>}
      {destination && (
        <>
          <p aria-label="After this regrip">
            <strong>{compact ? 'After regrip:' : 'After this regrip:'}</strong>{' '}
            {colors(destination)}
          </p>
          {workingSlot && <small>Working slot after the turn: {workingSlot}.</small>}
          {!compact && <p>Turn your whole cube with the animation. Continue from the new hold.</p>}
        </>
      )}
      {sliceMethod && (
        <small>
          {compact
            ? 'Keep your block frame. Only x, y and z rotate the whole cube.'
            : 'M / M′ move centers inside your held cube. Keep your block frame unless x / y / z asks for a physical whole-cube turn.'}
        </small>
      )}
      {hasInternalRotation && (
        <p>
          {compact
            ? 'Follow x, y and z rotations with your whole cube.'
            : 'Follow the physical rotations inside this formula. The holding colors update after each completed move.'}
        </p>
      )}
      {hasLayerTurn && !compact && (
        <small>
          Wide turns move two layers; M/E/S move one inner slice. Follow those layers, not a
          whole-cube rotation.
        </small>
      )}
      {!compact && (destination || hasInternalRotation) && (
        <small>Dragging the view only changes your viewpoint.</small>
      )}
    </section>
  );
}
