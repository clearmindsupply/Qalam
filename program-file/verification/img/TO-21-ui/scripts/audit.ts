import type { Page } from '@playwright/test';

/**
 * Every visible text run on the page: its colour, the background it sits on (solid colours
 * composited up the tree; gradients noted), size and weight, and the WCAG ratio.
 */
export const contrastAudit = (page: Page, where: string) =>
  page.evaluate((where) => {
    const parse = (c: string): [number, number, number, number] | null => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    };
    const over = (top: number[], bot: number[]) => {
      const a = top[3];
      return [0, 1, 2].map((i) => top[i] * a + bot[i] * (1 - a)).concat([1]);
    };
    const lum = (c: number[]) => {
      const f = (v: number) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (a: number[], b: number[]) => {
      const x = lum(a),
        y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const out: Record<string, { fg: string; bg: string; ratio: number; large: boolean; n: number; sample: string; grad: boolean; disabled: boolean }> = {};
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim();
      if (!text) continue;
      const el = node.parentElement!;
      if (el.closest('[aria-hidden="true"] svg, script, style, .sr-only, option')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      // skip anything inside a partly transparent ancestor (mid-animation or deliberately faded)
      let op = 1;
      let grad = false;
      const layers: number[][] = [];
      for (let e: Element | null = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        op *= parseFloat(s.opacity);
        const bg = parse(s.backgroundColor);
        if (s.backgroundImage && s.backgroundImage !== 'none' && !layers.length) grad = true;
        if (bg && bg[3] > 0) layers.push(bg);
        if (bg && bg[3] >= 1) break;
      }
      if (op < 0.98) continue;
      let base = [255, 255, 255, 1];
      for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
      const fg0 = parse(cs.color)!;
      const fg = over(fg0, base);
      const size = parseFloat(cs.fontSize),
        weight = parseInt(cs.fontWeight);
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const k = `${hex(fg)} on ${hex(base)}`;
      const disabled = !!el.closest(':disabled, [aria-disabled="true"]');
      const rr = Math.round(ratio(fg, base) * 100) / 100;
      const cur = out[k];
      const desc = `${el.tagName.toLowerCase()}.${String(el.className).split(' ').filter(Boolean).slice(0, 2).join('.')} "${text.slice(0, 30)}" ${size}px/${weight}`;
      if (!cur) out[k] = { fg: hex(fg), bg: hex(base), ratio: rr, large, n: 1, sample: desc, grad, disabled };
      else {
        cur.n++;
        if (!large && cur.large) {
          cur.large = false;
          cur.sample = desc;
        }
        cur.grad ||= grad;
        cur.disabled &&= disabled;
      }
    }
    return { where, pairs: Object.values(out).sort((a, b) => a.ratio - b.ratio) };
  }, where);
