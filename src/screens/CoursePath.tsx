import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { scrollBehavior } from '../core/motion';
import { MODULES, taughtWords, titled } from '../course';
import { useProgress, type Progress } from '../course/progress';
import type { CourseLesson, CourseModule } from '../course/types';
import { Icon, Mixed } from '../exercises/ui';
import {
  anyDone,
  doneIn,
  isDone,
  loadOpen,
  nodeAriaLabel,
  nodeId,
  pathNodes,
  rememberFocus,
  resumeNode,
  saveOpen,
  shortOf,
  takeFocus,
  takeJustDone,
  toggleId,
  trackLabel,
  unitBtnId,
  unitName,
  type NextNode,
  type NodeIcon,
  type NodeState,
} from './path';

const svg = (d: ReactNode) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

/** Path icons (design spec section 5). Sizes come from CSS. */
const PathIcon = {
  book: () =>
    svg(
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
        <path d="M6.5 17a2.5 2.5 0 0 0 0 5H20v-5" />
      </>,
    ),
  grip: () =>
    svg(
      <>
        {[6, 12, 18].map((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="currentColor" stroke="none" />))}
      </>,
    ),
  star: () => svg(<polygon points="12 3 14.8 9 21.3 9.8 16.5 14.2 17.8 20.7 12 17.4 6.2 20.7 7.5 14.2 2.7 9.8 9.2 9" />),
  /** A written page: Write about it. */
  page: () =>
    svg(
      <>
        <path d="M6 3h9l4 4v14H6z" />
        <path d="M15 3v4h4" />
        <path d="M9 11h7M9 14.5h7M9 18h4" />
      </>,
    ),
  chevron: () => svg(<path d="M9 6l6 6-6 6" />),
};

const iconFor = (kind: NodeIcon) =>
  kind === 'book'
    ? PathIcon.book()
    : kind === 'pen'
      ? Icon.pen()
      : kind === 'grip'
        ? PathIcon.grip()
        : kind === 'speaker'
          ? Icon.speaker()
          : kind === 'page'
            ? PathIcon.page()
            : PathIcon.star();

type FocusRequest = { id: string; scroll: 'center' | 'start' | 'none' };

/**
 * The Course tab: the next-part card, the review card, module chips, and the path of every module,
 * one row per unit and one node per part. Nothing is locked; any node opens its part.
 */
export function CoursePath({ go, review }: { go: (route: string) => void; review: ReactNode }) {
  const progress = useProgress();
  // Where the learner left off (40B-09): the Continue card, the Up next node and the chip dot all point here.
  const next = resumeNode(progress);
  const started = anyDone(progress);

  const [open, setOpen] = useState<string[]>(() => loadOpen() ?? (next ? [next.module.id] : []));
  /** The part just finished, animated once on this visit (gamify spec 5.5). */
  const [justDone] = useState(takeJustDone);
  const [focusReq, setFocusReq] = useState<FocusRequest | null>(null);
  /** The node last focused in each row, so Tab comes back to it. */
  const [rove, setRove] = useState<Record<string, string>>({});

  const setOpenSaved = (f: (o: string[]) => string[]) =>
    setOpen((o) => {
      const v = f(o);
      saveOpen(v);
      return v;
    });
  const openModule = (id: string) => setOpenSaved((o) => (o.includes(id) ? o : [...o, id]));
  const toggle = (id: string) => setOpenSaved((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  // Back from a part or a lesson page: open its module and put focus where the learner left.
  useEffect(() => {
    const f = takeFocus();
    if (!f) return;
    const module = MODULES.find((m) => m.lessons.some((l) => l.id === f.lessonId));
    if (!module) return;
    const lesson = module.lessons.find((l) => l.id === f.lessonId)!;
    const hasPart = pathNodes(lesson).some((n) => n.part === f.part);
    setOpen((o) => (o.includes(module.id) ? o : [...o, module.id]));
    setFocusReq({ id: hasPart ? nodeId(lesson.id, f.part) : unitBtnId(lesson.id), scroll: 'none' });
  }, []);

  useEffect(() => {
    if (!focusReq) return;
    const el = document.getElementById(focusReq.id);
    if (el) {
      if (focusReq.scroll === 'none') el.focus();
      else {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: focusReq.scroll, behavior: scrollBehavior() });
      }
    }
    setFocusReq(null);
  }, [focusReq]);

  const showNext = () => {
    if (!next) return;
    openModule(next.module.id);
    setFocusReq({ id: nodeId(next.lesson.id, next.node.part), scroll: 'center' });
  };

  const jump = (id: string) => {
    openModule(id);
    setFocusReq({ id: toggleId(id), scroll: 'start' });
  };

  const onRove = (lessonId: string, part: string) => setRove((r) => (r[lessonId] === part ? r : { ...r, [lessonId]: part }));

  return (
    <>
      <NextCard next={next} started={started} go={go} onShow={showNext} />
      {review}

      <div className="path-jump" role="group" aria-label="Jump to module">
        {MODULES.map((m) => (
          <button key={m.id} type="button" className="chip" onClick={() => jump(m.id)}>
            {next?.module.id === m.id && <span className="path-chip-dot" aria-hidden="true" />}
            {shortOf(m)}
          </button>
        ))}
      </div>

      {MODULES.map((m) => (
        <PathModule
          key={m.id}
          module={m}
          progress={progress}
          next={next}
          started={started}
          isOpen={open.includes(m.id)}
          onToggle={() => toggle(m.id)}
          rove={rove}
          onRove={onRove}
          go={go}
          justDone={justDone}
        />
      ))}

      <div className="path-keep">
        <button
          type="button"
          className="path-node path-keep-node"
          aria-label="Keep writing, practice everything you have studied"
          onClick={() => go('keep')}
        >
          {Icon.pen()}
        </button>
        <span className="path-keep-text">
          <span className="path-keep-label">Keep writing</span>
          <span className="path-keep-note">The path ends here. Writing does not.</span>
        </span>
      </div>
    </>
  );
}

function NextCard({
  next,
  started,
  go,
  onShow,
}: {
  next: NextNode | null;
  started: boolean;
  go: (route: string) => void;
  onShow: () => void;
}) {
  if (!next)
    return (
      <div className="path-next">
        <div className="continue-text">
          <span className="continue-label">Course complete</span>
          <span className="continue-what">Every part is done.</span>
        </div>
        <div className="path-next-actions">
          <button type="button" className="btn btn-secondary" onClick={() => go('practice')}>
            Go to practice
          </button>
          <button type="button" className="btn btn-primary" onClick={() => go('keep')}>
            Keep writing
          </button>
        </div>
      </div>
    );
  const { module, lesson, node } = next;
  const open = () => {
    rememberFocus(lesson.id, node.part);
    go(`course/${lesson.id}/${node.part}`);
  };
  return (
    <div className="path-next">
      <div className="continue-text">
        <span className="continue-label">{started ? 'Pick up where you left off' : 'Start here'}</span>
        <span className="continue-what">
          <Mixed text={`${unitName(module, lesson)}, ${titled(lesson.title, node.label)}`} />
        </span>
      </div>
      <div className="path-next-actions">
        <button type="button" className="btn btn-quiet" onClick={onShow}>
          Show on path
        </button>
        <button type="button" className="btn btn-primary" onClick={open}>
          {started ? 'Continue' : 'Start'}
        </button>
      </div>
    </div>
  );
}

interface ModuleProps {
  module: CourseModule;
  progress: Progress;
  next: NextNode | null;
  started: boolean;
  isOpen: boolean;
  onToggle: () => void;
  rove: Record<string, string>;
  onRove: (lessonId: string, part: string) => void;
  go: (route: string) => void;
  justDone: { lessonId: string; part: string } | null;
}

function PathModule({ module: m, progress, next, started, isOpen, onToggle, rove, onRove, go, justDone }: ModuleProps) {
  const total = m.lessons.reduce((n, l) => n + pathNodes(l).length, 0);
  const done = m.lessons.reduce((n, l) => n + doneIn(progress, l), 0);
  const complete = total > 0 && done === total;
  return (
    <section className="path-module" aria-labelledby={`mod-${m.id}`}>
      <h2 className="path-module-title">
        <button
          type="button"
          id={toggleId(m.id)}
          className="path-module-toggle"
          aria-expanded={isOpen}
          aria-controls={`mod-${m.id}-units`}
          onClick={onToggle}
        >
          <span className="path-chevron">{PathIcon.chevron()}</span>
          {complete && Icon.check()}
          <span id={`mod-${m.id}`} className="path-module-name">
            Module {m.number}: {m.title}
          </span>{' '}
          <span className={`path-module-count ${complete ? 'is-done' : ''}`}>
            {complete ? `All ${total} parts done` : `${done} of ${total} parts`}
          </span>
        </button>
      </h2>
      {isOpen && (
        <div className="module-head">
          {m.follows && <p className="module-follows">{m.follows}</p>}
          <p className="module-summary">{m.summary}</p>
          <div className="path-bar" role="img" aria-label={`${done} of ${total} parts done`}>
            <div className="path-bar-fill" style={{ width: `${total ? (100 * done) / total : 0}%` }} />
          </div>
        </div>
      )}
      <ol className="path-units" id={`mod-${m.id}-units`} hidden={!isOpen}>
        {isOpen &&
          m.lessons.map((l) => (
            <PathUnit
              key={l.id}
              module={m}
              lesson={l}
              progress={progress}
              next={next}
              started={started}
              roved={rove[l.id]}
              onRove={onRove}
              go={go}
              justDone={justDone}
            />
          ))}
      </ol>
    </section>
  );
}

interface UnitProps {
  module: CourseModule;
  lesson: CourseLesson;
  progress: Progress;
  next: NextNode | null;
  started: boolean;
  roved: string | undefined;
  onRove: (lessonId: string, part: string) => void;
  go: (route: string) => void;
  justDone: { lessonId: string; part: string } | null;
}

/** A pen that moves this far sideways on a row scrolls it, and the tap under it does not open a part. */
const PEN_DRAG = 8;
/** The widest edge fade, in px (40B-17); a row hiding less fades over just what it hides (R-101 F-4). */
const FADE = 56;
/** A row whose parts overflow by this many px or fewer is drawn a little tighter so they all fit (R-101 F-4). */
const SNUG = 24;

interface TrackEdges {
  /** px of parts hidden past each edge, not counting the track's padding */
  left: number;
  right: number;
  /** px taken off each part's slot so a row that just overflows fits */
  snug: number;
}

const sameEdges = (a: TrackEdges, b: TrackEdges) =>
  Math.abs(a.left - b.left) < 0.5 && Math.abs(a.right - b.right) < 0.5 && Math.abs(a.snug - b.snug) < 0.05;

/**
 * A row that holds more parts than fit (40B-17): it fades at the edge that has more, it starts
 * scrolled so its next part is in view, and a pen dragged along it scrolls it. Touch scrolls it
 * natively; a browser that pans for the pen itself cancels the pointer, which ends the drag here.
 *
 * The fade is as wide as what the edge hides, up to FADE, so it grows in as the row scrolls and a
 * row hiding a few px is not faded across a whole part (R-101 F-4). Only parts count as hidden, not
 * the track's padding: a row whose last part ends at the edge has nothing more to show. A row whose
 * parts overflow by SNUG px or fewer takes the overflow off its slots instead, so its last label
 * shows whole.
 */
function useTrackScroll(nextId: string | undefined) {
  const ref = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState<TrackEdges>({ left: 0, right: 0, snug: 0 });
  const snugRef = useRef(0);
  const drag = useRef<{ id: number; x: number; left: number; moved: boolean } | null>(null);
  const swallow = useRef(false);

  const measure = useCallback(() => {
    const el = ref.current;
    const first = el?.firstElementChild;
    if (!el || !first) return;
    const cs = getComputedStyle(el);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const n = el.children.length;
    // The slot CSS gives each part (a tenth of the track, 64 to 80 px), before any snug is taken off.
    const slot = first.getBoundingClientRect().width + snugRef.current;
    const over = padL + n * slot - el.clientWidth;
    const snug = over > 0.5 && over <= SNUG ? over / n : 0;
    const next = {
      left: Math.max(0, el.scrollLeft - padL),
      right: Math.max(0, el.scrollWidth - padR - el.scrollLeft - el.clientWidth),
      snug,
    };
    setEdges((e) => (sameEdges(e, next) ? e : next));
  }, []);

  // A changed snug changes the row's width: measure the edges again with it in place.
  useLayoutEffect(() => {
    if (snugRef.current === edges.snug) return;
    snugRef.current = edges.snug;
    measure();
  }, [edges.snug, measure]);

  // The next part in view, with the part before it for context, when it starts off the right edge.
  useLayoutEffect(() => {
    const el = ref.current;
    const node = nextId ? document.getElementById(nextId)?.closest('li') : null;
    if (el && node) {
      const t = el.getBoundingClientRect();
      const r = node.getBoundingClientRect();
      if (r.right > t.right) el.scrollLeft += r.left - t.left - r.width;
    }
    measure();
  }, [nextId, measure]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const end = (e: PointerEvent<HTMLOListElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      swallow.current = true;
      // The click that follows this pointerup, if any, comes in this task; a later tap is a new one.
      window.setTimeout(() => (swallow.current = false), 0);
    }
  };

  const props = {
    ref,
    onScroll: measure,
    onPointerDown: (e: PointerEvent<HTMLOListElement>) => {
      if (e.pointerType === 'pen') drag.current = { id: e.pointerId, x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLOListElement>) => {
      const d = drag.current;
      if (d?.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < PEN_DRAG) return;
      if (!d.moved) {
        d.moved = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
      e.currentTarget.scrollLeft = d.left - dx;
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture: (e: MouseEvent) => {
      if (!swallow.current) return;
      swallow.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
  const left = edges.left > 1;
  const right = edges.right > 1;
  const edge = `${left ? 'has-more-left' : ''} ${right ? 'has-more-right' : ''}`.trim();
  const style = {
    ...(edges.snug ? { ['--snug']: `${edges.snug.toFixed(2)}px` } : {}),
    ...(left ? { ['--fade-l']: `${Math.round(Math.min(FADE, edges.left))}px` } : {}),
    ...(right ? { ['--fade-r']: `${Math.round(Math.min(FADE, edges.right))}px` } : {}),
  } as CSSProperties;
  return { props, edge, style };
}

function PathUnit({ module: m, lesson: l, progress, next, started, roved, onRove, go, justDone }: UnitProps) {
  const nodes = pathNodes(l);
  const done = nodes.filter((n) => isDone(progress, l.id, n.part)).length;
  const allDone = nodes.length > 0 && done === nodes.length;
  const nextPart = next?.lesson.id === l.id ? next.node.part : undefined;
  // Roving tabindex: the node last focused in this row, else the next node if it is here, else the first.
  const stop = nodes.some((n) => n.part === roved) ? roved : (nextPart ?? nodes[0]?.part);
  // Only the words the unit's New words parts teach (40A-14); a unit without them shows no count.
  const taught = taughtWords(l).length;
  const words = taught ? `${taught} ${taught === 1 ? 'word' : 'words'}, ` : '';
  const unit = unitName(m, l);
  const track = useTrackScroll(nextPart ? nodeId(l.id, nextPart) : undefined);

  const onTrackKey = (e: KeyboardEvent<HTMLOListElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const btns = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('.path-node')];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const j =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? btns.length - 1
          : e.key === 'ArrowLeft'
            ? Math.max(0, i - 1)
            : Math.min(btns.length - 1, i + 1);
    btns[j].focus();
  };

  return (
    <li className={`path-unit ${allDone ? 'is-done' : ''}`}>
      <header className="path-unit-head">
        <h3 className="path-unit-title">
          <button
            type="button"
            id={unitBtnId(l.id)}
            className="path-unit-title-btn"
            onClick={() => {
              rememberFocus(l.id);
              go(`course/${l.id}`);
            }}
          >
            <span className="path-unit-label">{unit}</span>{' '}
            <span className="path-unit-name">
              <Mixed text={l.title} />
            </span>
          </button>
        </h3>
        <span className="path-unit-ar" lang="ar" aria-hidden="true">
          {l.titleAr}
        </span>
        <p className="path-unit-meta">
          {allDone ? `${words}${words ? 'all' : 'All'} ${nodes.length} parts done` : `${words}${done} of ${nodes.length} parts`}
        </p>
      </header>
      <ol
        {...track.props}
        className={`path-track ${track.edge}`.trim()}
        style={track.style}
        role="toolbar"
        aria-label={trackLabel(m, l)}
        onKeyDown={onTrackKey}
      >
        {nodes.map((n) => {
          const isNext = n.part === nextPart;
          const state: NodeState = isDone(progress, l.id, n.part) ? 'done' : isNext ? 'next' : 'not started';
          const fresh = state === 'done' && justDone?.lessonId === l.id && justDone.part === n.part;
          const classes = [
            'path-node-item',
            state === 'done' && 'is-done',
            isNext && 'is-next',
            fresh && 'is-just-done',
            isNext && justDone && 'is-just-next',
          ];
          return (
            <li key={n.part} role="none" className={classes.filter(Boolean).join(' ')}>
              <button
                type="button"
                id={nodeId(l.id, n.part)}
                className="path-node"
                tabIndex={n.part === stop ? 0 : -1}
                aria-label={nodeAriaLabel(m, l, n, state)}
                aria-current={isNext ? 'step' : undefined}
                onFocus={() => onRove(l.id, n.part)}
                onClick={() => {
                  rememberFocus(l.id, n.part);
                  go(`course/${l.id}/${n.part}`);
                }}
              >
                {state === 'done' ? Icon.check() : iconFor(n.icon)}
              </button>
              {fresh && (
                <span className="node-dots" aria-hidden="true">
                  {Array.from({ length: 8 }, (_, i) => (
                    <i key={i} style={{ ['--a' as string]: `${i * 45}deg` }} />
                  ))}
                </span>
              )}
              <span className="path-node-label" aria-hidden="true">
                {n.label}
              </span>
              {isNext && (
                <span className="path-next-tag" aria-hidden="true">
                  {started ? 'Up next' : 'Start here'}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </li>
  );
}
