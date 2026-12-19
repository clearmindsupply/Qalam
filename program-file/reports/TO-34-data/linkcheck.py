"""Check relative links and anchors in Markdown files, offline.

Usage: python3 -I linkcheck.py ROOT FILE...
Skips http(s) and mailto links. Anchors use GitHub's heading slug rules.
"""

import os
import re
import sys

LINK = re.compile(r'(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)')
HEADING = re.compile(r'^(#{1,6})\s+(.*?)\s*#*\s*$')


def strip_code(text):
    out, fenced = [], False
    for line in text.splitlines():
        if line.lstrip().startswith('```'):
            fenced = not fenced
            out.append('')
            continue
        out.append('' if fenced else re.sub(r'`[^`]*`', '', line))
    return out


def slug(title):
    title = re.sub(r'`([^`]*)`', r'\1', title)
    title = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', title)
    title = title.strip().lower()
    title = ''.join(c for c in title if c.isalnum() or c in ' -_')
    return title.replace(' ', '-')


def anchors(path):
    seen, result = {}, set()
    with open(path, encoding='utf-8') as fh:
        lines = fh.read().splitlines()
    fenced = False
    for line in lines:
        if line.lstrip().startswith('```'):
            fenced = not fenced
            continue
        m = None if fenced else HEADING.match(line)
        if m:
            base = slug(m.group(2))
            n = seen.get(base, 0)
            seen[base] = n + 1
            result.add(base if n == 0 else f'{base}-{n}')
    return result


def main():
    root, files = sys.argv[1], sys.argv[2:]
    bad, count = 0, 0
    for f in files:
        path = os.path.join(root, f)
        with open(path, encoding='utf-8') as fh:
            lines = strip_code(fh.read())
        for no, line in enumerate(lines, 1):
            for target in LINK.findall(line):
                if re.match(r'^(https?:|mailto:)', target):
                    continue
                count += 1
                file_part, _, frag = target.partition('#')
                dest = os.path.normpath(os.path.join(os.path.dirname(path), file_part)) if file_part else path
                if not os.path.exists(dest):
                    print(f'BROKEN  {f}:{no}  {target}  (no file {os.path.relpath(dest, root)})')
                    bad += 1
                    continue
                if frag:
                    if not dest.endswith('.md') or frag not in anchors(dest):
                        print(f'BROKEN  {f}:{no}  {target}  (no anchor #{frag})')
                        bad += 1
                        continue
                print(f'ok      {f}:{no}  {target}')
    print(f'{count} relative links checked, {bad} broken')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
