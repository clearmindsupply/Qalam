import { useCallback, useEffect, useRef, useState } from 'react';
import { updateSettings, useSettings } from '../core/settings';
import { StatsBar } from './StatsBar';
import { Icon } from '../exercises/ui';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { PAD_COLORS } from '../writing/guides';

/** Free pad with live pointer readings, to confirm the Surface Pen is coming through properly. */
export function PenLab({ onExit }: { onExit: () => void }) {
  const settings = useSettings();
  const pad = useRef<InkPadHandle>(null);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const fields = useRef<Record<string, HTMLElement | null>>({});
  const bar = useRef<HTMLDivElement>(null);
  const s = useRef({ type: 'none yet', pressure: 0, tiltX: 0, tiltY: 0, twist: 0, buttons: 0, hz: 0, n: 0, t0: 0, raf: 0 });
  const hasInkApi = typeof navigator !== 'undefined' && 'ink' in navigator;

  const paint = () => {
    s.current.raf = 0;
    const v = s.current;
    const set = (k: string, text: string) => {
      const el = fields.current[k];
      if (el && el.textContent !== text) el.textContent = text;
    };
    const btn = v.buttons & 32 ? 'eraser end' : v.buttons & 2 ? 'barrel button' : v.buttons & 1 ? 'tip' : 'hovering';
    set('type', v.type);
    set('pressure', v.pressure.toFixed(3));
    set('tilt', `${v.tiltX}°, ${v.tiltY}°`);
    set('twist', `${v.twist}°`);
    set('buttons', v.type === 'pen' ? btn : String(v.buttons));
    set('hz', v.hz ? `${Math.round(v.hz)} per second` : 'write to measure');
    if (bar.current) bar.current.style.transform = `scaleX(${v.pressure})`;
  };

  const onSample = useCallback((e: PointerEvent, phase: 'down' | 'move' | 'up', coalesced: number) => {
    const v = s.current;
    v.type = e.pointerType;
    v.pressure = phase === 'up' ? 0 : e.pressure;
    v.tiltX = e.tiltX;
    v.tiltY = e.tiltY;
    v.twist = e.twist;
    v.buttons = e.buttons;
    if (phase === 'down') {
      v.n = 0;
      v.t0 = e.timeStamp;
    } else if (phase === 'move' && e.buttons) {
      v.n += coalesced;
      const dt = e.timeStamp - v.t0;
      if (dt > 250) v.hz = (v.n * 1000) / dt;
    }
    if (!v.raf) v.raf = requestAnimationFrame(paint);
  }, []);

  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  const drawBackground = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.save();
    ctx.strokeStyle = PAD_COLORS.ruleFaint;
    ctx.lineWidth = 1;
    for (let y = 72; y < h; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
    ctx.strokeStyle = PAD_COLORS.margin;
    ctx.beginPath();
    ctx.moveTo(w - 40.5, 0);
    ctx.lineTo(w - 40.5, h);
    ctx.stroke();
    ctx.restore();
  }, []);

  const row = (k: string, label: string) => (
    <div className="lab-row">
      <dt>{label}</dt>
      <dd ref={(el) => (fields.current[k] = el)}>–</dd>
    </div>
  );

  return (
    <div className="lab">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Pen check</h1>
        <StatsBar mode="auto" />
      </header>
      <div className="lab-body">
        <InkPad
          ref={pad}
          className="pad lab-pad"
          drawBackground={drawBackground}
          onSample={onSample}
          tool={tool}
          label="Free writing pad"
        />
        <aside className="lab-side">
          <dl className="lab-read">
            {row('type', 'Input')}
            <div className="lab-row">
              <dt>Pressure</dt>
              <dd>
                <span ref={(el) => (fields.current.pressure = el)}>–</span>
                <div className="pressure" aria-hidden="true">
                  <div ref={bar} />
                </div>
              </dd>
            </div>
            {row('tilt', 'Tilt X, Y')}
            {row('twist', 'Twist')}
            {row('buttons', 'Pen state')}
            {row('hz', 'Samples')}
            <div className="lab-row">
              <dt>Low-latency ink</dt>
              <dd>{hasInkApi ? (settings.lowLatency ? 'On' : 'Off in settings') : 'Not available in this browser'}</dd>
            </div>
          </dl>
          <p className="lab-note">
            Flip the pen to erase with the eraser end, or hold the barrel button. With palm rejection on, finger touches on the pad are
            ignored once the pen has been used.
          </p>
          <div className="lab-tools">
            <button type="button" className="tool" onClick={() => pad.current?.undo()}>
              {Icon.undo()} Undo
            </button>
            <button
              type="button"
              className={`tool ${tool === 'erase' ? 'is-on' : ''}`}
              aria-pressed={tool === 'erase'}
              onClick={() => setTool((t) => (t === 'erase' ? 'ink' : 'erase'))}
            >
              {Icon.eraser()} Eraser
            </button>
            <button type="button" className="tool" onClick={() => pad.current?.clear()}>
              {Icon.clear()} Clear
            </button>
          </div>
          <div className="seg seg-block" role="radiogroup" aria-label="Pen style">
            {(['pen', 'qalam'] as const).map((st) => (
              <button
                key={st}
                type="button"
                role="radio"
                aria-checked={settings.penStyle === st}
                className={settings.penStyle === st ? 'is-on' : ''}
                onClick={() => updateSettings({ penStyle: st })}
              >
                {st === 'pen' ? 'Pen' : 'Qalam nib'}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Ink width {settings.nibSize}px</span>
            <input
              type="range"
              min={3}
              max={20}
              value={settings.nibSize}
              onChange={(e) => updateSettings({ nibSize: Number(e.target.value) })}
            />
          </label>
        </aside>
      </div>
    </div>
  );
}
