import { useRef, useState } from 'react';
import { MODELS, useClaude } from '../ai/claude';
import { makePracticeSet } from '../ai/practice';
import { topPatterns, useProfile } from '../ai/profile';
import { StatsBar } from './StatsBar';
import { Icon } from '../exercises/ui';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { ErrorPanel, LoadingPanel, PageTools, ReviewPanel, STATUS_LABEL, useClaudeCheck, useRuledPage, withArabic } from './writingPage';

/**
 * Free writing reviewed by Claude. Write anything on a ruled page; Claude reads it, says
 * what it read, corrects it, marks each mistake on the page, and remembers what keeps
 * coming up so the next check looks for it.
 */
export function FreeWrite({ onExit, go }: { onExit: () => void; go: (route: string) => void }) {
  const claude = useClaude();
  const profile = useProfile();
  const pad = useRef<InkPadHandle>(null);
  const { baselines, drawBackground } = useRuledPage();
  const review = useClaudeCheck(pad, baselines);
  const [hasInk, setHasInk] = useState(false);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [intended, setIntended] = useState('');
  const hasKey = !!claude.apiKey.trim();
  const modelLabel = MODELS.find((m) => m.id === claude.model)?.label ?? claude.model;
  const { phase, out } = review;
  // Not awaited: useClaudeCheck shows its own errors.
  const check = () => void review.check(intended);

  const practice = (letters: string[], words: { text: string; vocalized?: string }[]) => {
    if (!letters.length && !words.length) return;
    makePracticeSet(letters, words);
    go('run/practice');
  };

  const patterns = topPatterns(profile, 5);
  const patternLetters = [...new Set(patterns.map((p) => p.letter).filter((l): l is string => !!l))].slice(0, 4);

  const profilePanel = patterns.length > 0 && (
    <section className="fw-block">
      <h3>What keeps coming up</h3>
      <ul className="fw-patterns">
        {patterns.map((p) => (
          <li key={p.key}>
            <span>{withArabic(p.label)}</span>
            <span className="fw-count">
              {p.count}×{p.status ? `, ${STATUS_LABEL[p.status].toLowerCase()}` : ''}
            </span>
          </li>
        ))}
      </ul>
      {patternLetters.length > 0 && (
        <button type="button" className="btn btn-secondary btn-small" onClick={() => practice(patternLetters, [])}>
          Practice these letters
        </button>
      )}
      <p className="fw-muted">
        {profile.sessions} {profile.sessions === 1 ? 'page' : 'pages'} checked. Claude looks for these on every new page.
      </p>
    </section>
  );

  let panel: React.ReactNode;
  if (!hasKey) {
    panel = (
      <section className="fw-block">
        <h3>Connect Claude</h3>
        <p>
          Free writing sends a picture of your page to Claude, which reads it, corrects it, and marks each mistake. It needs your Claude API
          key.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => go('settings')}>
          Add API key
        </button>
      </section>
    );
  } else if (phase === 'loading') {
    panel = <LoadingPanel onStop={review.stop} />;
  } else if (phase === 'error') {
    panel = <ErrorPanel error={review.error} onRetry={check} retryDisabled={!hasInk} onSettings={() => go('settings')} />;
  } else if (phase === 'done' && out) {
    panel = (
      <ReviewPanel
        out={out}
        stale={review.stale}
        active={review.active}
        setActive={review.setActive}
        modelLabel={modelLabel}
        onPractice={practice}
      />
    );
  } else {
    panel = (
      <>
        <section className="fw-block">
          <h3>Write anything</h3>
          <p>
            A sentence about your day, words from class, a short paragraph. Then check it. Claude tells you what it read, corrects it, and
            marks each mistake on the page.
          </p>
        </section>
        {profilePanel}
      </>
    );
  }

  return (
    <div className="free">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Free write</h1>
        <span className="tool-grow" />
        {hasKey && <span className="fw-model">{modelLabel}</span>}
        <StatsBar mode="auto" />
      </header>
      <div className="free-body">
        <section className="free-main">
          <label className="free-intent">
            <span>What you meant to write, if you want to say (English or Arabic)</span>
            <input
              dir="auto"
              value={intended}
              onChange={(e) => setIntended(e.target.value)}
              placeholder="For example: I live in Virginia and I study Arabic."
            />
          </label>
          <InkPad
            ref={pad}
            className="pad free-pad"
            drawBackground={drawBackground}
            onChange={(s) => setHasInk(s.length > 0)}
            onStrokeStart={review.markStale}
            tool={tool}
            label="Free writing page"
          />
          <PageTools pad={pad} tool={tool} setTool={setTool} hasInk={hasInk} onClear={review.markStale}>
            <button type="button" className="btn btn-primary" onClick={check} disabled={!hasInk || !hasKey || phase === 'loading'}>
              {phase === 'loading' ? 'Checking…' : 'Check with Claude'}
            </button>
          </PageTools>
        </section>
        <aside className="free-side" aria-live="polite">
          {panel}
        </aside>
      </div>
    </div>
  );
}
