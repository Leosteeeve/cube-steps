import type { Ref } from 'react';
import type { CubeObservation, TeachingMove } from '../core/types';
import { NOTATION_ENTRIES } from '../club/moves/catalog';
import { CUBE_COLORS } from '../ui/cube-colors';
import type { SourcePlaybackController, SourcePlaybackSnapshot } from './controller';

const rotationAxes = { x: 'left–right', y: 'top–bottom', z: 'front–back' };
const viewpoints = {
  R: 'from the right',
  L: 'from the left',
  U: 'from above',
  D: 'from below',
  F: 'from the front',
  B: 'from the back',
};

export function SolveMovePanel({
  checkpointRef,
  player,
  position,
  centers,
  ready,
  canJump,
}: {
  checkpointRef: Ref<HTMLButtonElement>;
  player: SourcePlaybackController;
  position: SourcePlaybackSnapshot;
  centers: CubeObservation['centers'];
  ready: boolean;
  canJump: boolean;
}) {
  const { sections, actions } = player.timeline;
  const { sectionId, moveIndex, currentMove, playing } = position;
  const stage = sections.find((item) => item.id === sectionId);
  const upcoming = sections.find((item) => item.id === actions[position.actionIndex]?.sectionId);
  return (
    <div className="solve-instruction" role="group" aria-label="Turn to follow">
      <div className="solve-phase">
        <strong aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          {!currentMove
            ? 'All moves complete'
            : stage?.skipReason
              ? 'Stage complete'
              : (playing ? 'Move ' : 'Next move ') + (moveIndex + 1)}
        </strong>
        {canJump ? (
          <select
            aria-label="Jump to stage"
            value={sectionId}
            disabled={!ready}
            onChange={(e) => {
              const target = sections.find((item) => item.id === e.target.value);
              if (target) player.seekSection(target.id);
            }}
          >
            {sections.map((item, index) => (
              <option key={item.id} value={item.id}>
                {index + 1} · {item.label}
              </option>
            ))}
          </select>
        ) : (
          <span>{stage?.label}</span>
        )}
      </div>
      {currentMove && !stage?.skipReason ? (
        <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          <SolveTurnCue move={currentMove} centers={centers} />
        </div>
      ) : (
        <div className="solve-checkpoint">
          {currentMove && upcoming ? (
            <button
              ref={checkpointRef}
              type="button"
              disabled={!ready}
              onClick={() => player.seekSection(upcoming.id)}
            >
              Continue to {upcoming.label} →
            </button>
          ) : position.total ? (
            <button
              ref={checkpointRef}
              type="button"
              disabled={!ready}
              onClick={() => player.seekMove(0)}
            >
              Return to the starting cube ↺
            </button>
          ) : (
            <span>Your cube already matches on all six faces.</span>
          )}
        </div>
      )}
    </div>
  );
}

export function SolveTurnCue({
  move,
  centers,
}: {
  move: TeachingMove;
  centers?: CubeObservation['centers'];
}) {
  const entry = NOTATION_ENTRIES.find((item) => item.base === move.replace(/[2']/g, ''))!;
  const color =
    (entry.family === 'face' || entry.family === 'wide') && centers?.[entry.referenceFace];
  const direction = move.endsWith('2')
    ? entry.family === 'rotation'
      ? 'Half turn'
      : 'Half turn (180°) in either direction'
    : move.endsWith("'")
      ? '90° counterclockwise'
      : '90° clockwise';
  return (
    <div className="solve-turn-cue">
      <code>{move.replace("'", '′')}</code>
      <div>
        <div className="turn-subject">
          <strong>{entry.family === 'rotation' ? 'Rotate the whole cube' : entry.name}</strong>
          {color && (
            <span className="turn-center">
              <i aria-hidden="true" style={{ backgroundColor: CUBE_COLORS[color] }} />
              {color} center
            </span>
          )}
        </div>
        <span className="turn-direction">
          {direction}
          {move.endsWith('2') &&
            entry.family === 'rotation' &&
            ` about the ${rotationAxes[entry.axis]} axis`}
          {!move.endsWith('2') && ` when viewed ${viewpoints[entry.referenceFace]}`}
        </span>
      </div>
    </div>
  );
}
