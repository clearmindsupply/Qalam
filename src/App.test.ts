import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Home throws while rendering for as long as `broken` is set. */
const state = vi.hoisted(() => ({ broken: true }));
vi.mock('./screens/Home', async () => {
  const { createElement: h } = await import('react');
  return {
    Home: () => {
      if (state.broken) throw new Error('render failed');
      return h('p', { className: 'home-stub' }, 'Home');
    },
  };
});

const { App } = await import('./App');

it('a render error anywhere in the app shows the error screen, and Back to home recovers (R-40)', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  window.location.hash = '/practice';
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  act(() => root.render(createElement(App)));
  expect(host.querySelector('h1')?.textContent).toBe('Something went wrong. Your progress is saved.');

  state.broken = false;
  act(() => host.querySelector('button')!.click());
  expect(window.location.hash).toBe('#/');
  expect(host.querySelector('.home-stub')?.textContent).toBe('Home');
  act(() => root.unmount());
  host.remove();
});
