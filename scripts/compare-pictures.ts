// Finds the screens that look different from main. The browser tests take the pictures (test/app.ts), and the
// report on the pull request shows the ones this script keeps, before and after.
//
//   node scripts/compare-pictures.ts <main's pictures> <the new pictures> <folder for the result>
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export type Pictures = { changed: string[]; added: string[]; removed: string[]; same: number };

export function comparePictures(before: string, after: string, result: string): Pictures {
  const list = (folder: string) =>
    existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.png')) : [];
  const [old, now] = [list(before), list(after)];
  const found: Pictures = {
    changed: now.filter((file) => old.includes(file) && !looksTheSame(path.join(before, file), path.join(after, file))),
    added: now.filter((file) => !old.includes(file)),
    removed: old.filter((file) => !now.includes(file)),
    same: 0,
  };
  found.same = now.length - found.changed.length - found.added.length;

  mkdirSync(result, { recursive: true });
  for (const file of found.changed) copyFileSync(path.join(before, file), path.join(result, `before-${file}`));
  for (const file of [...found.changed, ...found.added]) {
    copyFileSync(path.join(after, file), path.join(result, `after-${file}`));
  }
  writeFileSync(path.join(result, 'pictures.json'), JSON.stringify(found, null, 2));
  return found;
}

/** Compares what an eye would see. The smoothed edges of letters differ a little from one browser to the next. */
function looksTheSame(before: string, after: string): boolean {
  const [a, b] = [readFileSync(before), readFileSync(after)];
  if (a.equals(b)) return true;
  const [old, now] = [PNG.sync.read(a), PNG.sync.read(b)];
  if (old.width !== now.width || old.height !== now.height) return false;
  return pixelmatch(old.data, now.data, undefined, old.width, old.height, { threshold: 0.1 }) === 0;
}

if (import.meta.main) {
  const [before, after, result] = process.argv.slice(2);
  if (!before || !after || !result) throw new Error('Give it three folders: before, after, and one for the result.');
  const { changed, added, removed, same } = comparePictures(before, after, result);
  console.log(
    `${changed.length} screens changed, ${added.length} are new, ${removed.length} are gone, ${same} are the same.`,
  );
}
