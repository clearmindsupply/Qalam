import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import type { CapacitorBridge } from './bridge';
import { getPlatform, nativeShell } from './index';

/** Puts a bridge on window, possibly an incomplete or broken one, as a native shell would. */
const setBridge = (bridge: Partial<CapacitorBridge>) => (window.Capacitor = bridge as CapacitorBridge);

afterEach(() => {
  delete window.Capacitor;
});

describe('nativeShell', () => {
  it('is null in a browser', () => {
    expect(nativeShell()).toBeNull();
  });

  it('names the shell when Capacitor says it is native', () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => 'android' });
    expect(nativeShell()).toBe('android');
    setBridge({ isNativePlatform: () => true, getPlatform: () => 'ios' });
    expect(nativeShell()).toBe('ios');
  });

  it('is null when the bridge is there but not native, unknown, or broken', () => {
    setBridge({ isNativePlatform: () => false, getPlatform: () => 'web' });
    expect(nativeShell()).toBeNull();
    setBridge({ isNativePlatform: () => true, getPlatform: () => 'electron' });
    expect(nativeShell()).toBeNull();
    setBridge({});
    expect(nativeShell()).toBeNull();
    setBridge({
      isNativePlatform: () => {
        throw new Error('bridge not ready');
      },
    });
    expect(nativeShell()).toBeNull();
  });
});

describe('getPlatform', () => {
  it('returns the web platform, the same one each time', () => {
    const p = getPlatform();
    expect(p.id).toBe('web');
    expect(getPlatform()).toBe(p);
  });

  it('returns the web platform inside a native shell too, until the native pieces exist', () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => 'android' });
    expect(getPlatform().id).toBe('web');
  });
});

describe('the platform layer', () => {
  it('imports no package, so the web bundle gains no dependency (ruling R-80)', () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    const sources = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    expect(sources.sort()).toEqual(['bridge.ts', 'index.ts', 'mirror.ts', 'types.ts', 'voices.ts', 'web.ts']);
    for (const f of sources) {
      const imports = [...readFileSync(join(dir, f), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]);
      for (const spec of imports) expect(spec, `${f} imports ${spec}`).toMatch(/^\.\//);
    }
  });
});
