import { beforeEach, expect, it, vi } from 'vitest';

/**
 * Starting the app (TO-33 Q-06, ruling R-81): if the app cannot load, or its first render throws
 * past the app's own error boundary, the page says so in a short plain message instead of staying blank.
 */

const MESSAGE = 'Qalam could not start. Your progress is saved. Close this page and open it again.';
const alert = () => document.querySelector('#root [role="alert"]')?.textContent;

beforeEach(() => {
  vi.resetModules();
  vi.doUnmock('./App');
  document.body.innerHTML = '<div id="root"></div>';
  vi.doMock('./core/fonts', () => ({ loadFonts: () => Promise.resolve() }));
  vi.doMock('./debug', () => ({ installDebug: () => {} }));
});

it('renders the app as before when it starts', async () => {
  vi.doMock('./App', async () => {
    const { createElement } = await import('react');
    return { App: () => createElement('p', { className: 'app-stub' }, 'App') };
  });
  await import('./main');
  await vi.waitFor(() => expect(document.querySelector('#root .app-stub')?.textContent).toBe('App'));
  expect(alert()).toBeUndefined();
});

it('shows a short plain message instead of a blank page when the app cannot load', async () => {
  const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.doMock('./App', () => {
    throw new Error('Not enough distractors for كتاب');
  });
  await import('./main');
  await vi.waitFor(() => expect(alert()).toBe(MESSAGE));
  expect(logged.mock.calls[0][0]).toBe('Qalam could not start.');
});

it("shows the same message when the first render throws past the app's own boundary", async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.doMock('./App', () => ({
    App: () => {
      throw new Error('render failed');
    },
  }));
  await import('./main');
  await vi.waitFor(() => expect(alert()).toBe(MESSAGE));
});
