import { useRef, useState, type ChangeEvent } from 'react';
import {
  ClaudeError,
  inSettings,
  looksLikeKey,
  MODELS,
  testConnection,
  updateClaude,
  useClaude,
  type ClaudeModel,
  type Effort,
} from '../ai/claude';
import { clearProfile, useProfile } from '../ai/profile';
import { speak, useVoices } from '../audio/tts';
import {
  applyBackup,
  backupFileName,
  countBackup,
  makeBackup,
  MAX_BACKUP_BYTES,
  parseBackup,
  serializeBackup,
  TOO_LARGE,
  UNREADABLE,
  type Backup,
  type ParseResult,
} from '../core/backup';
import { DEFAULT_SETTINGS, updateSettings, useSettings } from '../core/settings';
import { GoalChoices } from './Achievements';
import { useFlushOnMount } from './Celebrate';
import { StatsBar } from './StatsBar';
import { Icon } from '../exercises/ui';
import { APP_SOURCE, APP_VERSION } from '../version';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const what = (c: { parts: number; review: number }) =>
  `${count(c.parts, 'finished part', 'finished parts')} and ${count(c.review, 'review item', 'review items')}`;

/** Save progress to a file, and load it back (for moving to a new copy of the app or a new device). */
function ProgressSection() {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ backup: Backup; name: string; skipped: number } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = () => {
    const b = makeBackup();
    const name = backupFileName();
    const url = URL.createObjectURL(new Blob([serializeBackup(b)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setPending(null);
    setMsg({ ok: true, text: `Saved ${what(countBackup(b))} to ${name}. Your Claude key is not in the file.` });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    let r: ParseResult;
    try {
      r = f.size > MAX_BACKUP_BYTES ? { ok: false, error: TOO_LARGE } : parseBackup(await f.text());
    } catch {
      // A file that cannot be read (moved or locked since it was picked) says so instead of failing silently (Q-06).
      r = { ok: false, error: UNREADABLE };
    }
    if (!r.ok) {
      setPending(null);
      setMsg({ ok: false, text: r.error });
      return;
    }
    setMsg(null);
    setPending({ backup: r.backup, name: f.name, skipped: r.skipped });
  };

  const load = () => {
    if (!pending) return;
    applyBackup(pending.backup);
    setMsg({ ok: true, text: `Loaded ${what(countBackup(pending.backup))} from ${pending.name}.` });
    setPending(null);
  };

  const saved = pending?.backup.saved ? new Date(pending.backup.saved) : null;
  return (
    <section>
      <h2>Progress</h2>
      <div className="field">
        <span>Back up your progress</span>
        <small>
          Your progress, review queue, and settings are kept in Edge on this device only. Save them to a file before you update Qalam,
          switch Edge profiles, clear browsing data, or move to another device, then load the file to bring them back. Your Claude key is
          never saved in the file.
        </small>
        <span className="voice-row">
          <button type="button" className="btn btn-secondary" onClick={save}>
            Save my progress
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => input.current?.click()}>
            Load progress
          </button>
          <input
            ref={input}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => void onFile(e)}
            aria-label="Progress file"
          />
        </span>
      </div>
      {pending && (
        <div className="field load-confirm" role="group" aria-labelledby="load-h">
          <span id="load-h">Load {pending.name}?</span>
          <small>
            {saved && !Number.isNaN(saved.getTime()) ? `Saved on ${saved.toLocaleDateString()} by Qalam ${pending.backup.app}. ` : ''}
            Loading it replaces what is on this device now: {what(countBackup(makeBackup()))} become {what(countBackup(pending.backup))},
            and your settings change to the ones in the file. Your Claude key stays as it is.
            {pending.skipped > 0 &&
              ` ${count(pending.skipped, 'entry in the file is', 'entries in the file are')} left out, because this copy of Qalam has no such lesson or item, or the values are not valid.`}
          </small>
          <span className="voice-row">
            <button type="button" className="btn btn-primary" onClick={load}>
              Replace my progress
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setPending(null)}>
              Cancel
            </button>
          </span>
        </div>
      )}
      {msg && (
        <small className={msg.ok ? 'msg-good' : 'msg-bad'} role="status">
          {msg.text}
        </small>
      )}
    </section>
  );
}

function Toggle({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="field field-toggle">
      <span className="field-text">
        <span>{label}</span>
        {note && <small>{note}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function ClaudeSection() {
  const c = useClaude();
  const profile = useProfile();
  const [show, setShow] = useState(false);
  const [keyInWorkspace, setKeyInWorkspace] = useState(false);
  const [test, setTest] = useState<{ state: 'idle' | 'busy' | 'ok' | 'fail'; msg: string }>({ state: 'idle', msg: '' });
  const run = async () => {
    setTest({ state: 'busy', msg: 'Checking…' });
    try {
      const reply = await testConnection();
      setTest({ state: 'ok', msg: `Connected. Claude replied: ${reply}` });
    } catch (e) {
      setTest({ state: 'fail', msg: e instanceof ClaudeError ? inSettings(e.message) : 'The test did not go through.' });
    }
  };
  return (
    <section>
      <h2>Claude (free write)</h2>
      <label className="field">
        <span>API key</span>
        <span className="voice-row">
          <input
            type={show ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={c.apiKey}
            placeholder="sk-ant-api…"
            onChange={(e) => {
              updateClaude({ apiKey: e.target.value });
              setTest({ state: 'idle', msg: '' });
            }}
          />
          <button type="button" className="btn btn-secondary" onClick={() => setShow((v) => !v)}>
            {show ? 'Hide' : 'Show'}
          </button>
        </span>
        <small>
          Create one at{' '}
          <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">
            platform.claude.com/settings/keys
          </a>
          . API use is billed separately from a Claude subscription. Give the key an expiration and set a spend limit in the Console. Qalam
          keeps the key in memory for this window only. It does not save it in Edge's storage or in a progress file, so paste it again each
          time you open or reload Qalam. The key is sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check
          that did not go through, or Test connection.
        </small>
      </label>
      <label className="field">
        <span>Workspace ID (only if Claude asks for one)</span>
        <input
          type="text"
          spellCheck={false}
          value={c.workspaceId}
          placeholder="wrkspc_…"
          onChange={(e) => {
            // A value that holds an API key anywhere, even after other text, is never stored (IV&V B F-2, R-60).
            const keyHere = looksLikeKey(e.target.value);
            setKeyInWorkspace(keyHere);
            if (!keyHere) updateClaude({ workspaceId: e.target.value });
          }}
        />
        {keyInWorkspace ? (
          <small className="msg-bad" role="alert">
            That looks like an API key. Paste it in the API key field.
          </small>
        ) : (
          <small>Needed only for keys that are not scoped to a single workspace.</small>
        )}
      </label>
      <label className="field">
        <span>Model</span>
        <select value={c.model} onChange={(e) => updateClaude({ model: e.target.value as ClaudeModel })}>
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <small>{MODELS.find((m) => m.id === c.model)?.note}</small>
      </label>
      <div className="field">
        <span>Feedback depth</span>
        <div className="seg" role="radiogroup" aria-label="Feedback depth">
          {(
            [
              ['low', 'Quick'],
              ['medium', 'Standard'],
              ['high', 'Thorough'],
            ] as [Effort, string][]
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={c.effort === v}
              className={c.effort === v ? 'is-on' : ''}
              onClick={() => updateClaude({ effort: v })}
            >
              {label}
            </button>
          ))}
        </div>
        <small>Thorough reads messy pages more carefully but takes longer and costs a little more.</small>
      </div>
      <div className="field">
        <span className="voice-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void run()}
            disabled={!c.apiKey.trim() || test.state === 'busy'}
          >
            Test connection
          </button>
        </span>
        {test.msg && (
          <small className={test.state === 'fail' ? 'msg-bad' : test.state === 'ok' ? 'msg-good' : ''} role="status">
            {test.msg}
          </small>
        )}
      </div>
      <div className="field">
        <span>Writing history</span>
        <small>
          {profile.sessions} {profile.sessions === 1 ? 'page' : 'pages'} checked, {Object.keys(profile.patterns).length} recurring patterns
          tracked on this device.
        </small>
        <span>
          <button type="button" className="btn btn-quiet" onClick={() => clearProfile()} disabled={!profile.sessions}>
            Clear writing history
          </button>
        </span>
      </div>
    </section>
  );
}

export function Settings({ onExit }: { onExit: () => void }) {
  const s = useSettings();
  useFlushOnMount();
  const voices = useVoices('ar');
  return (
    <div className="settings">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Settings</h1>
        <StatsBar mode="auto" />
      </header>
      <div className="settings-body">
        <section>
          <h2>Pen</h2>
          <div className="field">
            <span>Ink style</span>
            <div className="seg" role="radiogroup" aria-label="Ink style">
              {(['pen', 'qalam'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  role="radio"
                  aria-checked={s.penStyle === st}
                  className={s.penStyle === st ? 'is-on' : ''}
                  onClick={() => updateSettings({ penStyle: st })}
                >
                  {st === 'pen' ? 'Pen' : 'Qalam nib'}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>Ink width {s.nibSize}px</span>
            <input type="range" min={3} max={20} value={s.nibSize} onChange={(e) => updateSettings({ nibSize: Number(e.target.value) })} />
          </label>
          {s.penStyle === 'qalam' && (
            <label className="field">
              <span>Nib angle {s.nibAngle}°</span>
              <input
                type="range"
                min={20}
                max={90}
                value={s.nibAngle}
                onChange={(e) => updateSettings({ nibAngle: Number(e.target.value) })}
              />
            </label>
          )}
          <Toggle
            label="Palm rejection"
            note="Ignore finger and palm touches on the pad once the pen has been used."
            checked={s.penOnly}
            onChange={(v) => updateSettings({ penOnly: v })}
          />
          <Toggle
            label="Low-latency ink"
            note="Lets Windows draw the newest ink ahead of the app in Edge. Turn off if you see stray trails."
            checked={s.lowLatency}
            onChange={(v) => updateSettings({ lowLatency: v })}
          />
        </section>

        <ClaudeSection />

        <section>
          <h2>Grading</h2>
          <label className="field">
            <span>Handwriting score to pass: {s.passScore}</span>
            <input
              type="range"
              min={40}
              max={90}
              step={5}
              value={s.passScore}
              onChange={(e) => updateSettings({ passScore: Number(e.target.value) })}
            />
          </label>
          <Toggle
            label="Check words as I write"
            note="In sentences, each word is checked when you pause or start the next word. Check word still works."
            checked={s.autoCheck}
            onChange={(v) => updateSettings({ autoCheck: v })}
          />
          {s.autoCheck && (
            <div className="field">
              <span>Pause before checking</span>
              <div className="seg" role="radiogroup" aria-label="Pause before checking">
                {(['short', 'normal', 'long'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={s.checkPause === p}
                    className={s.checkPause === p ? 'is-on' : ''}
                    onClick={() => updateSettings({ checkPause: p })}
                  >
                    {p === 'short' ? 'Short' : p === 'normal' ? 'Normal' : 'Long'}
                  </button>
                ))}
              </div>
              <small>How long the pen rests before a word is checked.</small>
            </div>
          )}
        </section>

        <section>
          <h2>Goals and motion</h2>
          <div className="field">
            <span>Daily goal</span>
            <GoalChoices goal={s.dailyGoal} />
          </div>
          <div className="field">
            <span>Motion</span>
            <div className="seg" role="radiogroup" aria-label="Motion">
              {(['full', 'reduced'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={s.motion === m}
                  className={s.motion === m ? 'is-on' : ''}
                  onClick={() => updateSettings({ motion: m })}
                >
                  {m === 'full' ? 'Full' : 'Reduced'}
                </button>
              ))}
            </div>
            <small>Reduced turns off confetti and moving celebrations. Your Windows setting for reduced motion also does this.</small>
          </div>
        </section>

        <section>
          <h2>Sound</h2>
          <Toggle label="Sound effects" checked={s.sounds} onChange={(v) => updateSettings({ sounds: v })} />
          <Toggle
            label="Speak what you choose and write"
            note="Letters are read by their names, words and sentences from fully vowelled text."
            checked={s.speakTiles}
            onChange={(v) => updateSettings({ speakTiles: v })}
          />
          <label className="field">
            <span>Arabic voice</span>
            {voices.length ? (
              <span className="voice-row">
                <select value={s.voiceURI} onChange={(e) => updateSettings({ voiceURI: e.target.value })}>
                  <option value="">Best available</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-secondary" onClick={() => speak('مرحبا، كيف حالك؟', 'ar')}>
                  Test
                </button>
              </span>
            ) : (
              <small>
                No Arabic voice found. In Edge, the Arabic natural voices appear here when you are online. For offline speech, add an Arabic
                voice in Windows Settings under Time and language, then Speech.
              </small>
            )}
          </label>
        </section>

        <ProgressSection />

        <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ ...DEFAULT_SETTINGS })}>
          Restore defaults
        </button>

        <p className="version-line">
          Version {APP_VERSION}, source {APP_SOURCE}
        </p>
      </div>
    </div>
  );
}
