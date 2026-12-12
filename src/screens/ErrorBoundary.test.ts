import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** A screen that throws while rendering for as long as `broken` is set. */
let broken = true;
function Screen() {
  if (broken) throw new Error('render failed');
  return createElement('p', { className: 'fine' }, 'Home');
}

describe('the top-level error boundary (R-40)', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    window.location.hash = '/course/m1-l1/words-1';
    broken = true;
    // React and the boundary both log the error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('shows the message on a render error, and Back to home clears it and routes home', () => {
    act(() => root.render(createElement(ErrorBoundary, null, createElement(Screen))));
    expect(host.querySelector('h1')?.textContent).toBe('Something went wrong. Your progress is saved.');
    const button = host.querySelector('button')!;
    expect(button.textContent).toBe('Back to home');
    expect(document.activeElement).toBe(button);
    expect(host.querySelector('.fine')).toBeNull();
    expect(console.error).toHaveBeenCalled();

    broken = false;
    act(() => button.click());
    expect(window.location.hash).toBe('#/');
    expect(host.querySelector('.fine')?.textContent).toBe('Home');
    expect(host.textContent).not.toContain('Something went wrong');
  });

  it('renders the app untouched when nothing fails', () => {
    broken = false;
    act(() => root.render(createElement(ErrorBoundary, null, createElement(Screen))));
    expect(host.textContent).toBe('Home');
  });
});
