// npm run pr: lists PR 214's changes, one commit each, with the files each one touches.
// Read one with: git show <sha>   (or the whole PR: git diff main...origin/s6/pr-214)
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim();

export function prRef(): string {
  for (const ref of ['s6/pr-214', 'origin/s6/pr-214']) {
    try {
      git('rev-parse', '--verify', '--quiet', ref);
      return ref;
    } catch {
      /* try the next */
    }
  }
  console.error('PR 214 not found. Run: git fetch origin');
  process.exit(2);
}

// A fresh GitHub clone has main locally but the s6/ branches only under origin/: use whichever exists.
export function mainRef(): string {
  for (const ref of ['main', 'origin/main']) {
    try {
      git('rev-parse', '--verify', '--quiet', ref);
      return ref;
    } catch {
      /* try the next */
    }
  }
  return 'HEAD';
}

export function prChanges() {
  const ref = prRef();
  const base = git('merge-base', mainRef(), ref);
  return git('log', '--reverse', '--format=%h%x09%s', `${base}..${ref}`)
    .split('\n')
    .filter((l) => /\tPR 214 \(\d\/\d\)/.test(l))
    .map((l) => {
      const [sha = '', subject = ''] = l.split('\t');
      const n = Number(subject.match(/\((\d)\//)?.[1]);
      const files = git('show', '--format=', '--name-status', sha).split('\n').filter(Boolean);
      return { n, sha, subject: subject.replace(/^PR 214 \(\d\/\d\):\s*/, ''), files };
    });
}

if (process.argv[1]?.endsWith('pr.ts')) {
  console.log(`PR 214 · "Refactor carrier layer for NorthStar Express" · ${prRef()}\n`);
  for (const c of prChanges()) {
    console.log(`${c.n}  ${c.sha}  ${c.subject}`);
    for (const f of c.files) console.log(`      ${f.replace('\t', '  ')}`);
  }
  console.log(`\nRead one change: git show <sha>     Whole PR: git diff ${mainRef()}...${prRef()}`);
}
