import { useState } from 'react';
import { ClaudeError, MODELS, testConnection, updateClaude, useClaude, type ClaudeModel, type Effort } from '../ai/claude';
import { clearProfile, useProfile } from '../ai/profile';
import { speak, useVoices } from '../audio/tts';
import { DEFAULT_SETTINGS, updateSettings, useSettings } from '../core/settings';
import { Icon } from '../exercises/ui';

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
  const [test, setTest] = useState<{ state: 'idle' | 'busy' | 'ok' | 'fail'; msg: string }>({ state: 'idle', msg: '' });
  const run = async () => {
    setTest({ state: 'busy', msg: 'Checking…' });
    try {
      const reply = await testConnection();
      setTest({ state: 'ok', msg: `Connected. Claude replied: ${reply}` });
    } catch (e) {
      setTest({ state: 'fail', msg: e instanceof ClaudeError ? e.message : 'The test did not go through.' });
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
          . API use is billed separately from a Claude subscription. Give the key an expiration and set a spend limit in the Console. The
          key is kept in Edge on this device and sent only to api.anthropic.com.
        </small>
      </label>
      <Toggle
        label="Remember the key on this device"
        note="Off: the key is forgotten when the app window closes."
        checked={c.remember}
        onChange={(v) => updateClaude({ remember: v })}
      />
      <label className="field">
        <span>Workspace ID (only if Claude asks for one)</span>
        <input
          type="text"
          spellCheck={false}
          value={c.workspaceId}
          placeholder="wrkspc_…"
          onChange={(e) => updateClaude({ workspaceId: e.target.value })}
        />
        <small>Needed only for keys that are not scoped to a single workspace.</small>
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
          <button type="button" className="btn btn-secondary" onClick={run} disabled={!c.apiKey.trim() || test.state === 'busy'}>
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
  const voices = useVoices('ar');
  return (
    <div className="settings">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Settings</h1>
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

        <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ ...DEFAULT_SETTINGS })}>
          Restore defaults
        </button>
      </div>
    </div>
  );
}
