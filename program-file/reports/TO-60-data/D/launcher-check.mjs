// TO-60 D: checks Open Qalam.cmd without Windows. Usage: node launcher-check.mjs <head .cmd> <base .cmd> <pwsh>
// 1. Static: CRLF line ends, the PowerShell line holds no character cmd would act on inside quotes, HKLM is read before
//    HKCU, the fallback start by name and the default-browser line are as before, and every other line is unchanged.
// 2. The PowerShell line of each file runs under PowerShell 7 with mocks.ps1 standing in for the registry, the file
//    system and Start-Process, over a table of cases; cmd's "if errorlevel 1 start" is applied to the exit code.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [headPath, basePath, pwsh] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(p, 'latin1');
const head = read(headPath);
const base = read(basePath);
const psLine = (text) => text.split('\r\n').find((l) => l.startsWith('powershell '));
const psCommand = (line) => line.slice(line.indexOf('-Command "') + '-Command "'.length, line.lastIndexOf('"'));

let fails = 0;
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) fails++;
};

console.log('== Static checks on the head file');
check(!/[^\r]\n/.test(head) && head.endsWith('\r\n'), 'every line ends in CRLF (.gitattributes: *.cmd eol=crlf)');
const cmd = psCommand(psLine(head));
check(!/[%!^&|<>"]/.test(cmd), 'the PowerShell string holds none of % ! ^ & | < > or a double quote, so cmd passes it through as written');
check(cmd.indexOf("'HKLM'") > -1 && cmd.indexOf("'HKLM'") < cmd.indexOf("'HKCU'"), 'HKLM is read before HKCU');
check(/msedge\\\.exe\\z'/.test(cmd) && cmd.includes('Test-Path -LiteralPath $p -PathType Leaf'), 'a value is used only if it is a full path whose file name is msedge.exe and the file exists');
check(cmd.includes('else { Start-Process msedge -ArgumentList $a }'), 'otherwise Edge is started by name, as before');
const oldCmd = psCommand(psLine(base));
check(oldCmd.includes("Start-Process msedge -ArgumentList ('--app=' + $u)") && cmd.includes("$a = '--app=' + $u"), 'the same --app argument as before');
const strip = (t) => t.split('\r\n').filter((l) => !l.startsWith('powershell ') && !l.startsWith('rem Edge comes') && !/^rem (is used only|started by name)/.test(l));
check(JSON.stringify(strip(head)) === JSON.stringify(strip(base)), 'every other line is as before, the default-browser line included');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_EDGE = 'C:\\Users\\cal\\AppData\\Local\\Microsoft\\Edge\\Application\\msedge.exe';
const NOT_EDGE = 'C:\\Users\\cal\\Downloads\\not-edge.exe';
const cases = [
  ['Edge installed: HKLM names it (the usual machine)', { reg: { HKLM: EDGE, HKCU: null }, files: [EDGE] }],
  ['HKLM names Edge, HKCU names another exe (RT-07)', { reg: { HKLM: EDGE, HKCU: NOT_EDGE }, files: [EDGE, NOT_EDGE] }],
  ['per-user Edge: HKCU only', { reg: { HKLM: null, HKCU: USER_EDGE }, files: [USER_EDGE] }],
  ['HKCU only, naming another exe (RT-07)', { reg: { HKLM: null, HKCU: NOT_EDGE }, files: [NOT_EDGE] }],
  ['HKLM names an msedge.exe that is gone, HKCU another exe', { reg: { HKLM: 'C:\\gone\\msedge.exe', HKCU: NOT_EDGE }, files: [NOT_EDGE] }],
  ['HKLM names evil-msedge.exe', { reg: { HKLM: 'C:\\Users\\cal\\Downloads\\evil-msedge.exe', HKCU: null }, files: ['C:\\Users\\cal\\Downloads\\evil-msedge.exe'] }],
  ['HKLM names msedge.exe.bak', { reg: { HKLM: `${EDGE}.bak`, HKCU: null }, files: [`${EDGE}.bak`] }],
  ['HKLM names a relative msedge.exe', { reg: { HKLM: 'msedge.exe', HKCU: null }, files: ['msedge.exe'] }],
  ['HKLM value in quotes', { reg: { HKLM: `"${EDGE}"`, HKCU: null }, files: [EDGE] }],
  ['HKLM value with characters Windows refuses in a path', { reg: { HKLM: 'C:\\a|b\\msedge.exe', HKCU: USER_EDGE }, files: [USER_EDGE] }],
  ['HKLM value is binary', { reg: { HKLM: [1, 2, 3], HKCU: null }, files: [EDGE] }],
  ['no App Paths entry, no Edge', { reg: { HKLM: null, HKCU: null }, files: [] }],
  ['HKLM names Edge but it does not start', { reg: { HKLM: EDGE, HKCU: null }, files: [EDGE], startFails: [EDGE] }],
];

// %~dp0dist\\index.html on the owner's machine; a space in it, to check the file URL is escaped.
const APP = 'C:\\Users\\Cal S\\Qalam\\dist\\index.html';
const ARG = '--app=file:///C:/Users/Cal%20S/Qalam/dist/index.html';
const run = (command, c) => {
  let out = '';
  let code = 0;
  try {
    out = execFileSync(pwsh, ['-NoProfile', '-NonInteractive', '-Command', `. '${join(here, 'mocks.ps1')}'; ${command}`], {
      env: { ...process.env, APP, TO60_CASE: JSON.stringify({ startFails: [], ...c }) },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (e) {
    out = String(e.stdout ?? '');
    code = e.status ?? -1;
  }
  const launched = out.split('\n').find((l) => l.startsWith('LAUNCH ')) ?? '';
  const exe = launched ? launched.slice(7, launched.indexOf(' --app=')) : '';
  const read = /\(registry read: ([^)]*)\)/.exec(launched)?.[1] ?? '';
  // cmd: "if errorlevel 1 start "" "%APP%"" opens the page in the default browser.
  return { code, opens: code === 0 && exe ? exe : code >= 1 ? 'default browser (errorlevel 1)' : '?', read, arg: launched.includes(` ${ARG} `) };
};

console.log('\n== The PowerShell line of each file, run under PowerShell 7 with mocks.ps1, then cmd\'s errorlevel line');
console.log('   (Start-Process msedge by name is mocked as Windows App Paths lookup, HKCU then HKLM, unchecked: an assumption)');
for (const [name, c] of cases) {
  const before = run(oldCmd, c);
  const after = run(cmd, c);
  console.log(`\n${name}\n  before (d6b97e6): exit ${before.code}, opens ${before.opens}\n  after  (head):    exit ${after.code}, opens ${after.opens}${after.read ? `; registry read: ${after.read}` : ''}`);
  const same = before.opens === after.opens;
  console.log(`  ${same ? 'same as before' : 'CHANGED'}`);
  if (after.code === 0) check(after.arg, `  head passes ${ARG}`);
  if (before.code === 0) check(before.arg, `  d6b97e6 passes ${ARG}`);
}
console.log(`\n${fails ? `${fails} check(s) failed` : 'all static checks passed'}`);
process.exit(fails ? 1 : 0);
