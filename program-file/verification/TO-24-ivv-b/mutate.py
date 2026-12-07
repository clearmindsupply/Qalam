# Apply one mutation to the scratch copy of claude.ts, run the key unit tests, restore. Prints a line per mutation.
import subprocess
import sys

SRC = '/tmp/ivvb24/mut/src/ai/claude.ts'
ORIG = open('/tmp/ivvb24/claude.ts.orig').read()

MUTATIONS = {
    'M1 persist writes the key to sessionStorage': (
        "    localStorage.setItem(CFG_KEY, JSON.stringify(optionsOf(cfg)));\n  } catch {\n    /* storage unavailable */\n  }\n}",
        "    localStorage.setItem(CFG_KEY, JSON.stringify(optionsOf(cfg)));\n    sessionStorage.setItem(OLD_KEY, cfg.apiKey);\n  } catch {\n    /* storage unavailable */\n  }\n}",
    ),
    'M2 load reads the old session key': (
        "  return { ...options, apiKey: '' };",
        "  let k = '';\n  try { k = sessionStorage.getItem(OLD_KEY) ?? ''; } catch { /* */ }\n  return { ...options, apiKey: k };",
    ),
    'M2b load reads the old session key before deleting it': (
        "  try {\n    sessionStorage.removeItem(OLD_KEY);",
        "  let k2 = '';\n  try { k2 = sessionStorage.getItem(OLD_KEY) ?? ''; } catch { /* */ }\n  try {\n    sessionStorage.removeItem(OLD_KEY);",
    ),
    'M3 no sessionStorage delete': ("    sessionStorage.removeItem(OLD_KEY);", "    void 0;"),
    'M4 no localStorage delete of the old name': ("    localStorage.removeItem(OLD_KEY);", "    void 0;"),
    'M5 persist writes the whole config (key included) to localStorage': (
        "    localStorage.setItem(CFG_KEY, JSON.stringify(optionsOf(cfg)));",
        "    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));",
    ),
    'M6 v1 not rewritten when it holds a key': ("  if (raw !== null && raw !== clean)", "  if (false)"),
    'M7 load takes apiKey from v1': (
        "  return { ...options, apiKey: '' };",
        "  return { ...options, apiKey: typeof (parsed as { apiKey?: unknown })?.apiKey === 'string' ? (parsed as { apiKey: string }).apiKey : '' };",
    ),
    'M8 persist on every keystroke (options only)': ("  if (!sameOptions(before, cfg)) persist();", "  void before;\n  persist();"),
}

which = sys.argv[1:] or list(MUTATIONS)
for name in which:
    old, new = MUTATIONS[name]
    assert ORIG.count(old) == 1, name
    open(SRC, 'w').write(ORIG.replace(old, new))
    r = subprocess.run(['npx', 'vitest', 'run', 'src/ai/claude.test.ts', 'src/core/stored.test.ts', 'src/core/backup.test.ts'],
                       cwd='/tmp/ivvb24/mut', capture_output=True, text=True)
    out = r.stdout + r.stderr
    summary = [l.strip() for l in out.splitlines() if l.strip().startswith('Tests')]
    print(f'{name}: exit {r.returncode}; {summary[-1] if summary else out[-300:]}')
open(SRC, 'w').write(ORIG)
r = subprocess.run(['cmp', SRC, '/tmp/ivvb24/claude.ts.orig'])
print('restored, cmp exit', r.returncode)
