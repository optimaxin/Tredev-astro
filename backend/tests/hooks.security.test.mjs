// Security regression test for the Claude Code hooks in .claude/settings.json.
//
//   node --test tests/hooks.security.test.mjs          (npm run test:hooks)
//   HOOK_SETTINGS=<path> node --test ...               test a candidate settings file instead of the real one
//
// The hook payload (the user's prompt, tool input, file names) is attacker-influenced text. It must reach the handler as DATA
// on stdin and no shell may ever parse it. The old wrapper, `cmd /c "IF EXIST ..."`, run under Git Bash, opened an
// interactive cmd that executed the payload as commands (found 2026-11-29; it created stray files from `>` in prompts).
//
// This test never runs the old wrapper. It runs the commands found in the settings file against a STUB handler in a temp
// project, under every shell available on the machine, and checks: argv and stdin arrive intact, nothing is executed,
// no file is created, the exit code is passed through, and a missing handler is a silent no-op.
// Mocked handler; real shells.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SETTINGS = process.env.HOOK_SETTINGS || path.resolve(HERE, '..', '..', '.claude', 'settings.json');
const settings = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));
const commands = [...new Set(Object.values(settings.hooks).flat().flatMap((g) => g.hooks).map((h) => h.command))];

const which = (exe) => spawnSync(process.platform === 'win32' ? 'where' : 'which', [exe], { encoding: 'utf8' }).stdout?.split(/\r?\n/)[0];
// Git for Windows' bash is the shell Claude Code uses on this machine (NOT System32\bash.exe, which is WSL).
const gitExe = process.platform === 'win32' ? which('git') : '';
const gitRoots = gitExe ? [1, 2, 3].map((n) => path.resolve(path.dirname(gitExe), ...Array(n).fill('..'))) : [];   // Git\cmd, Git\mingw64\bin
const GIT_BASH = [process.env.GIT_BASH, ...gitRoots.flatMap((r) => [path.join(r, 'bin', 'bash.exe'), path.join(r, 'usr', 'bin', 'bash.exe')]),
  'C:\\Program Files\\Git\\bin\\bash.exe'].filter(Boolean).find((x) => fs.existsSync(x));
const SHELLS = {
  ...(GIT_BASH ? { 'git-bash': (c) => [GIT_BASH, ['-c', c], {}] } : process.platform !== 'win32' ? { sh: (c) => ['/bin/sh', ['-c', c], {}] } : {}),
  ...(process.platform === 'win32' ? {
    cmd: (c) => [process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${c}"`], { windowsVerbatimArguments: true }],
    ...(which('pwsh') ? { pwsh: (c) => [which('pwsh'), ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', c], {}] } : {}),
    ...(which('powershell') ? { powershell5: (c) => [which('powershell'), ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', c], {}] } : {}),
  } : {}),
};

// Payloads built from the metacharacters of every shell. Each tries to create a file named pwned-*.
const PAYLOADS = {
  ampersand: { prompt: 'x" & echo PWNED > pwned-amp.txt & "' },
  pipe: { prompt: 'x | echo PWNED > pwned-pipe.txt' },
  substitution: { prompt: '$(touch pwned-subst) `touch pwned-tick` ${IFS}' },
  percent: { prompt: '%COMSPEC% /c echo PWNED > pwned-pct.txt %PATH%' },
  redirect: { prompt: '> pwned-redirect.txt < pwned-in.txt 2> pwned-err.txt' },
  semicolon: { prompt: '"; echo PWNED > pwned-semi.txt; "' },
  quotes: { prompt: `' " \\" \\' ^ ! && || ; \n\r\n\t` },
  caret: { prompt: '^& echo PWNED > pwned-caret.txt' },
  powershell: { prompt: '"; New-Item pwned-ps.txt; "$(New-Item pwned-ps2.txt)"' },
  toolInput: { tool_name: 'Bash', tool_input: { command: 'a & echo PWNED > pwned-tool.txt', file_path: '..\\..\\pwned-path.txt' } },
  unicode: { prompt: 'शनि 4th house मंगल — "सातवें" ✓ 🚀' },
};
const RAW_PAYLOADS = {
  'not json': '}{ & echo PWNED > pwned-raw.txt',
  'raw newline': 'line1\n& echo PWNED > pwned-nl.txt\nline3',
  empty: '',
  large: JSON.stringify({ prompt: 'A'.repeat(1_000_000) + ' & echo PWNED > pwned-big.txt' }),
};

function project({ withHandler = true, files = ['hook-handler.cjs', 'auto-memory-hook.mjs'] } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hooksec-'));
  const proj = path.join(root, 'proj dir');          // a space: the old wrapper needed careful quoting for this
  const home = path.join(root, 'home');
  const cwd = path.join(root, 'elsewhere');
  const records = path.join(root, 'records');
  for (const d of [proj, home, cwd, records]) fs.mkdirSync(d, { recursive: true });
  const helpers = path.join(proj, '.claude', 'helpers');
  fs.mkdirSync(helpers, { recursive: true });
  const stub = (esm) => (esm
    ? `import fs from 'node:fs';let d='';process.stdin.setEncoding('utf8');process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{fs.writeFileSync(process.env.RECORD_DIR+'/'+process.pid+'.json',JSON.stringify({argv:process.argv.slice(2),stdin:d,cwd:process.cwd()}));process.exit(Number(process.env.STUB_EXIT||0))});`
    : `const fs=require('fs');let d='';process.stdin.setEncoding('utf8');process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{fs.writeFileSync(process.env.RECORD_DIR+'/'+process.pid+'.json',JSON.stringify({argv:process.argv.slice(2),stdin:d,cwd:process.cwd()}));process.exit(Number(process.env.STUB_EXIT||0))});`);
  if (withHandler) for (const f of files) fs.writeFileSync(path.join(helpers, f), stub(f.endsWith('.mjs')));
  return { root, proj, home, cwd, records, helpers };
}

function snapshot(dirs) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'AppData' && path.basename(d) === 'home') continue;      // PowerShell's own profile folders, not the payload
      const p = path.join(d, e.name); out.push(p); if (e.isDirectory()) walk(p);
    }
  };
  dirs.forEach(walk);
  return out.sort();
}

function run(shellName, command, payload, p, extraEnv = {}) {
  const [exe, args, opts] = SHELLS[shellName](command);
  const input = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return spawnSync(exe, args, {
    input, cwd: p.cwd, encoding: 'utf8', timeout: 60_000, maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, CLAUDE_PROJECT_DIR: p.proj, USERPROFILE: p.home, HOME: p.home, RECORD_DIR: p.records, ...extraEnv }, ...opts,
  });
}

const records = (p) => fs.readdirSync(p.records).map((f) => JSON.parse(fs.readFileSync(path.join(p.records, f), 'utf8')));
const handlerOf = (command) => command.match(/(hook-handler\.cjs|auto-memory-hook\.mjs)\s+([\w-]+)\s*$/);

test('no hook or status line command uses cmd /c or cmd.exe', () => {
  const all = [...commands, settings.statusLine?.command].filter(Boolean);
  assert.ok(commands.length > 0);
  for (const c of all) assert.doesNotMatch(c, /\bcmd(\.exe)?\s+\/[cks]\b/i, c.slice(0, 120));
});

test('every hook command names a handler and an event the launcher can pass as plain words', () => {
  for (const c of commands) {
    const m = handlerOf(c);
    assert.ok(m, `unrecognised hook command: ${c.slice(0, 100)}`);
    assert.match(m[2], /^[a-z][a-z-]*$/);
  }
});

assert.ok(Object.keys(SHELLS).length > 0, 'no shell found to test with');

for (const shell of Object.keys(SHELLS)) {
  test(`[${shell}] every hook command delivers argv and stdin intact, runs nothing, creates no file`, () => {
    for (const command of commands) {
      const p = project();
      const before = snapshot([p.proj, p.cwd, p.home]);
      const payload = { prompt: 'x" & echo PWNED > pwned-all.txt & "', cwd: 'a|b', tool_input: { command: '%PATH% $(id) `id`' } };
      const r = run(shell, command, payload, p);
      assert.equal(r.status, 0, `${shell}: ${command.slice(-40)} exited ${r.status}: ${r.stderr}`);
      const [rec] = records(p);
      assert.ok(rec, `${shell}: the handler never ran for ${command.slice(-40)}`);
      assert.deepEqual(rec.argv, [handlerOf(command)[2]]);
      assert.equal(rec.stdin, JSON.stringify(payload), 'stdin must arrive byte for byte');
      assert.deepEqual(snapshot([p.proj, p.cwd, p.home]), before, 'the hook created or changed files');
      assert.ok(!fs.readdirSync(p.cwd).some((f) => /pwned/i.test(f)));
      assert.ok(!/^PWNED/m.test(String(r.stdout)), 'a payload command echoed output');
    }
  });

  test(`[${shell}] hostile payloads are data: none is executed and none creates a file`, () => {
    const command = commands.find((c) => /hook-handler\.cjs route$/.test(c));
    const all = { ...Object.fromEntries(Object.entries(PAYLOADS).map(([k, v]) => [k, JSON.stringify(v)])), ...RAW_PAYLOADS };
    for (const [name, payload] of Object.entries(all)) {
      const p = project();
      const before = snapshot([p.proj, p.cwd, p.home]);
      const r = run(shell, command, payload, p);
      assert.equal(r.status, 0, `${shell}/${name}: exit ${r.status}: ${String(r.stderr).slice(0, 200)}`);
      const [rec] = records(p);
      assert.ok(rec, `${shell}/${name}: handler did not run`);
      assert.equal(rec.stdin, payload, `${shell}/${name}: stdin altered`);
      assert.deepEqual(snapshot([p.proj, p.cwd, p.home]), before, `${shell}/${name}: files changed`);
      assert.doesNotMatch(String(r.stdout) + String(r.stderr), /Microsoft Windows \[Version|C:\\.*>/i, `${shell}/${name}: a command interpreter ran the payload`);
    }
  });

  test(`[${shell}] the handler runs from the user's profile when the project has none, and a missing handler is a silent no-op`, () => {
    const command = commands.find((c) => /hook-handler\.cjs route$/.test(c));
    const p = project({ withHandler: false });
    const userHelpers = path.join(p.home, '.claude', 'helpers');
    fs.mkdirSync(userHelpers, { recursive: true });
    const q = project();                                           // a source of the stub
    fs.copyFileSync(path.join(q.helpers, 'hook-handler.cjs'), path.join(userHelpers, 'hook-handler.cjs'));
    const r = run(shell, command, { prompt: 'p' }, p);
    assert.equal(r.status, 0);
    assert.equal(records(p).length, 1, 'fallback to the profile handler did not happen');
    const none = project({ withHandler: false });
    const r2 = run(shell, command, { prompt: 'p' }, none);
    assert.equal(r2.status, 0);
    assert.equal(r2.stdout + r2.stderr, '', 'a missing handler must say nothing');
    assert.equal(records(none).length, 0);
  });

  test(`[${shell}] the handler's exit code is passed through (a blocking hook must still block)`, () => {
    const command = commands.find((c) => /hook-handler\.cjs pre-bash$/.test(c));
    for (const code of [0, 1, 2]) {
      const p = project();
      const r = run(shell, command, { command: 'ls' }, p, { STUB_EXIT: String(code) });
      // PowerShell -Command reports any non-zero native exit as 1; every other shell passes the code through.
      if (/^(pwsh|powershell)/.test(shell)) assert.equal(r.status === 0, code === 0);
      else assert.equal(r.status, code);
    }
  });
}

test('the real handler treats hostile payloads as data (real handler, temp project, fake home)', () => {
  const realHelpers = path.resolve(HERE, '..', '..', '.claude', 'helpers');
  const events = ['route', 'pre-bash', 'post-bash', 'pre-edit', 'notify'];
  const shell = Object.keys(SHELLS)[0];
  for (const event of events) {
    const command = commands.find((c) => new RegExp(`hook-handler\\.cjs ${event}$`).test(c))
      || commands.find((c) => /hook-handler\.cjs route$/.test(c)).replace(/route$/, event);
    const p = project({ withHandler: false });
    const helpers = path.join(p.proj, '.claude', 'helpers');
    fs.mkdirSync(helpers, { recursive: true });
    for (const f of fs.readdirSync(realHelpers)) {
      if (/\.(cjs|js|json)$/.test(f) && fs.statSync(path.join(realHelpers, f)).size > 0) fs.copyFileSync(path.join(realHelpers, f), path.join(helpers, f));
    }
    const hostile = { prompt: 'x" & echo PWNED > pwned-real.txt & "', command: 'a | echo PWNED > pwned-real2.txt', tool_input: { command: '$(touch pwned-real3)' } };
    const r = run(shell, command, hostile, p, { CI: '1', RUFLO_NO_AUTO_ENABLE: '1', RUFLO_FUNNEL: '0' });
    assert.ok(r.status === 0 || r.status === 1, `${event}: exit ${r.status} ${String(r.stderr).slice(0, 200)}`);
    const created = snapshot([p.proj, p.cwd, p.home]).map((f) => path.basename(f));
    assert.ok(!created.some((f) => /pwned/i.test(f)), `${event}: a payload created a file: ${created.filter((f) => /pwned/i.test(f))}`);
    assert.ok(!/^PWNED/m.test(String(r.stdout)), `${event}: a payload command ran`);
  }
});
