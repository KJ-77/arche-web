import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { PNG } from 'pngjs';
import { comparePictures } from './compare-pictures.ts';
import { showPictures } from './report-sections.ts';

const folder = mkdtempSync(path.join(tmpdir(), 'pictures-'));
after(() => rmSync(folder, { recursive: true, force: true }));

/** A white picture with a black square in it, somewhere. */
function draw(where: string, file: string, { width = 60, square = 10, shade = 0 } = {}) {
  const png = new PNG({ width, height: 40 });
  png.data.fill(255);
  for (let y = 0; y < 8; y += 1) {
    for (let x = square; x < square + 8; x += 1) png.data.fill(shade, (y * width + x) * 4, (y * width + x) * 4 + 3);
  }
  mkdirSync(path.join(folder, where), { recursive: true });
  writeFileSync(path.join(folder, where, file), PNG.sync.write(png));
}
const compare = (name: string) =>
  comparePictures(
    path.join(folder, `${name}/old`),
    path.join(folder, `${name}/new`),
    path.join(folder, `${name}/result`),
  );

describe('comparing pictures', () => {
  it('keeps the screens that changed, both ways, and leaves out the rest', () => {
    draw('a/old', 'desktop-same.png');
    draw('a/new', 'desktop-same.png');
    draw('a/old', 'desktop-moved.png');
    draw('a/new', 'desktop-moved.png', { square: 14 });
    draw('a/old', 'phone-wider.png');
    draw('a/new', 'phone-wider.png', { width: 61 });
    draw('a/old', 'desktop-gone.png');
    draw('a/new', 'desktop-new.png');
    assert.deepEqual(compare('a'), {
      changed: ['desktop-moved.png', 'phone-wider.png'],
      added: ['desktop-new.png'],
      removed: ['desktop-gone.png'],
      same: 1,
    });
    assert.deepEqual(readdirSync(path.join(folder, 'a/result')).sort(), [
      'after-desktop-moved.png',
      'after-desktop-new.png',
      'after-phone-wider.png',
      'before-desktop-moved.png',
      'before-phone-wider.png',
      'pictures.json',
    ]);
  });

  it('ignores a difference nobody could see', () => {
    draw('b/old', 'desktop-shade.png', { shade: 0 });
    draw('b/new', 'desktop-shade.png', { shade: 3 });
    assert.equal(compare('b').same, 1);
  });

  it('calls every screen new when there is nothing to compare with', () => {
    draw('c/new', 'desktop-first.png');
    assert.deepEqual(compare('c').added, ['desktop-first.png']);
  });
});

describe('showing pictures', () => {
  it('puts before and after side by side, under a name a person would use', () => {
    const page = showPictures(path.join(folder, 'a/result'), 'https://example.com/p') ?? '';
    assert.match(page, /^\*\*Screens:\*\* 2 look different, 1 is new, 1 is gone, and 1 looks the same\./);
    assert.match(
      page,
      /\| Moved \| <img src="https:\/\/example\.com\/p\/before-desktop-moved\.png".*after-desktop-moved\.png"/,
    );
    assert.match(page, /\| Wider \(phone\) \|/);
    assert.match(page, /\| New \| new \|/);
  });

  it('shows nothing but plain names, whatever the pull request calls its pictures', () => {
    const where = path.join(folder, 'd');
    mkdirSync(where);
    const list = { changed: ['x"><script>.png', '../../secret.png'], added: [], removed: [], same: 0 };
    writeFileSync(path.join(where, 'pictures.json'), JSON.stringify(list));
    assert.equal(showPictures(where, 'https://example.com'), '**Screens:** 2 look different.');
  });

  it('stays silent when no pictures were taken', () => {
    assert.equal(showPictures(path.join(folder, 'nowhere'), 'https://example.com'), null);
  });
});
