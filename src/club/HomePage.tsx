import { TourEntry } from './tutorial/TourEntry';
import { HeroCube } from './hero/HeroCube';
import { ProgressStatus } from './learning/use-club-progress';
import { useGuidanceTarget } from '../ui/guidance';
import { SectionReveal } from './components/SectionReveal';

export function HomePage({
  resumeHref,
  resumeMethod,
}: {
  resumeHref?: string;
  resumeMethod?: string;
}) {
  const start = useGuidanceTarget('home.start'),
    learn = useGuidanceTarget('home.learn'),
    moves = useGuidanceTarget('home.moves'),
    timer = useGuidanceTarget('home.timer'),
    help = useGuidanceTarget('home.help');
  return (
    <div className="club-home">
      <section className="club-opening club-container" aria-labelledby="club-welcome-title">
        <div className="club-masthead">
          <p className="club-kicker">
            <span className="club-facelets" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            A student-led club at Webb
          </p>
          <TourEntry tourId="home" />
        </div>
        <div className="club-opening-spread">
          <div className="club-opening-copy">
            <h1 id="club-welcome-title">
              Pick up <span>a cube.</span>
            </h1>
            <p className="club-intro">
              Learn your first solve with a friend at Webb Cubing Club, or race the same scramble
              and compare your moves.
            </p>
            <div className="club-actions">
              <a ref={start} className="club-primary" href={resumeHref ?? '#/find-your-route'}>
                {resumeHref ? 'Resume learning' : 'Find my starting point'}{' '}
                <span aria-hidden="true">→</span>
              </a>
              {resumeMethod && <span className="club-resume-method">{resumeMethod}</span>}
            </div>
          </div>
          <figure className="club-cube-study">
            <HeroCube />
            <figcaption>
              <span>U · U′</span> Turn the top layer, then undo it.
            </figcaption>
          </figure>
        </div>
      </section>
      <nav className="club-tool-list club-container" aria-label="Practice shortcuts">
        <a ref={moves} href="#/moves">
          <span className="club-tool-symbol" aria-hidden="true">
            R′
          </span>
          <span>
            Move Explorer<small>See how each turn works</small>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
        <a ref={timer} href="#/timer">
          <span className="club-tool-symbol" aria-hidden="true">
            :00
          </span>
          <span>
            Practice timer<small>Time a solve and track your averages</small>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="#/algorithms">
          <span className="club-tool-symbol" aria-hidden="true">
            [ ]
          </span>
          <span>
            Algorithm library<small>Look up a case or build a practice set</small>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      </nav>
      <SectionReveal
        as="section"
        className="club-pathways club-container"
        aria-labelledby="club-pathways-title"
      >
        <div className="club-section-heading">
          <div>
            <p className="club-kicker">Find your way in</p>
            <h2 id="club-pathways-title">Start where you are.</h2>
          </div>
          {resumeHref && (
            <a className="club-text-link" href="#/find-your-route">
              Take the short quiz <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        <ol className="club-path-list">
          <li className="club-path-row">
            <span className="club-path-index" aria-hidden="true">
              01
            </span>
            <h3>I’m learning my first solve.</h3>
            <p>Learn the notation, then build your first solve layer by layer.</p>
            <div className="club-path-action">
              <a ref={learn} className="club-text-link" href="#/learn/notation">
                Start with the basics <span aria-hidden="true">→</span>
              </a>
            </div>
          </li>
          <li className="club-path-row">
            <span className="club-path-index" aria-hidden="true">
              02
            </span>
            <h3>I can solve. Help me improve.</h3>
            <p>Pair corners and edges with CFOP, or build blocks with Roux.</p>
            <div className="club-path-action">
              <a className="club-text-link" href="#/learn/cfop/intro">
                Learn CFOP <span aria-hidden="true">→</span>
              </a>
              <a className="club-text-link" href="#/learn/roux/intro">
                Learn Roux <span aria-hidden="true">→</span>
              </a>
            </div>
          </li>
          <li className="club-path-row">
            <span className="club-path-index" aria-hidden="true">
              03
            </span>
            <h3>I want focused practice.</h3>
            <p>Train case recognition, or work on Roux’s last-layer corners (CMLL).</p>
            <div className="club-path-action">
              <a className="club-text-link" href="#/practice">
                Recognition practice <span aria-hidden="true">→</span>
              </a>
              <a className="club-text-link" href="#/cmll-practice">
                CMLL practice <span aria-hidden="true">→</span>
              </a>
            </div>
          </li>
        </ol>
        <div className="club-lab-note">
          <p>
            <span className="club-inline-status">Experimental</span> Want to inspect a solve in
            detail? Compare generated routes and explore decisions in the Labs.
          </p>
          <div className="club-lab-links">
            <a className="club-text-link" href="#/lab">
              CFOP Lab <span aria-hidden="true">↗</span>
            </a>
            <a className="club-text-link" href="#/roux-lab">
              Roux Lab <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </SectionReveal>
      <SectionReveal as="section" className="club-at-webb" aria-labelledby="club-together">
        <div className="club-container">
          <div>
            <p className="club-kicker">At Webb Cubing Club</p>
            <h2 id="club-together">Work it out together.</h2>
          </div>
          <div>
            <p>
              Try the same scramble with a partner. Pause after the first few turns and explain
              which pieces you’re watching. Then swap cubes and try their approach.
            </p>
            <ProgressStatus />
          </div>
        </div>
      </SectionReveal>
      <div ref={help} className="club-help-note club-container">
        <p>
          <strong>Need a hand getting started?</strong> Open Page tour for a short introduction,
          with Skip and Exit always available.
        </p>
        <a className="club-text-link" href="#/guide">
          Watch the website guide <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
