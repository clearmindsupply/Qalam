import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useLater } from './later';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** The scheduler from the latest render of a component that uses it. */
const seen: ReturnType<typeof useLater>[] = [];
function Item() {
  seen.push(useLater());
  return null;
}

function mount() {
  const root = createRoot(document.createElement('div'));
  act(() => root.render(createElement(Item)));
  return {
    rerender: () => act(() => root.render(createElement(Item))),
    unmount: () => act(() => root.unmount()),
  };
}

beforeEach(() => {
  seen.length = 0;
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

it('runs each call after its own delay, in time order', () => {
  const item = mount();
  const later = seen[0];
  const ran: string[] = [];
  later(() => ran.push('slow'), 100);
  later(() => ran.push('quick'), 50);
  vi.advanceTimersByTime(49);
  expect(ran).toEqual([]);
  vi.advanceTimersByTime(1);
  expect(ran).toEqual(['quick']);
  vi.advanceTimersByTime(50);
  expect(ran).toEqual(['quick', 'slow']);
  item.unmount();
});

it('drops whatever is still waiting when the item closes, so a late word never plays over the next item', () => {
  const item = mount();
  const said = vi.fn();
  seen[0](() => said('first'), 100);
  seen[0](() => said('second'), 300);
  vi.advanceTimersByTime(100);
  expect(said).toHaveBeenCalledTimes(1);
  item.unmount();
  vi.advanceTimersByTime(1000);
  expect(said.mock.calls).toEqual([['first']]);
});

it('clears only the timers still waiting at close', () => {
  const item = mount();
  const clear = vi.spyOn(globalThis, 'clearTimeout');
  seen[0](() => {}, 10);
  seen[0](() => {}, 500);
  vi.advanceTimersByTime(10);
  clear.mockClear();
  item.unmount();
  expect(clear).toHaveBeenCalledTimes(1);
});

it('gives the same function on every render', () => {
  const item = mount();
  item.rerender();
  expect(seen).toHaveLength(2);
  expect(seen[1]).toBe(seen[0]);
  item.unmount();
});
