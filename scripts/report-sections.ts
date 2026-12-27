// The part of the report only an app with screens needs: what looks different, before and after.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Pictures } from './compare-pictures.ts';
import type { Section } from './report.ts';

/** `folder` holds what compare-pictures.ts kept, and `address` is where the pictures can be seen online. */
export function showPictures(folder: string, address: string): string | null {
  const list = path.join(folder, 'pictures.json');
  if (!existsSync(list)) return null;
  const { changed, added, removed, same } = JSON.parse(readFileSync(list, 'utf8')) as Pictures;
  // The names come from the pull request's own code, so only plain ones get through.
  const plain = (files: string[]) => files.filter((file) => /^[a-z0-9-]+\.png$/.test(file));

  const summary = [
    { n: changed.length, one: 'looks different', more: 'look different' },
    { n: added.length, one: 'is new', more: 'are new' },
    { n: removed.length, one: 'is gone', more: 'are gone' },
    { n: same, one: 'looks the same', more: 'look the same' },
  ].flatMap(({ n, one, more }) => (n === 0 ? [] : [`${n} ${n === 1 ? one : more}`]));
  const picture = (file: string) =>
    `<img src="${address}/${file}" width="${file.includes('-phone-') ? 200 : 380}" alt="">`;
  const rows = [
    ...plain(changed).map((file) => `| ${title(file)} | ${picture(`before-${file}`)} | ${picture(`after-${file}`)} |`),
    ...plain(added).map((file) => `| ${title(file)} | new | ${picture(`after-${file}`)} |`),
    ...plain(removed).map((file) => `| ${title(file)} | gone | |`),
  ];
  const heading = `**Screens:** ${new Intl.ListFormat('en').format(summary)}.`;
  if (rows.length === 0) return heading;
  return [heading, '', '| | Before | After |', '| --- | --- | --- |', ...rows].join('\n');
}

/** "phone-deleting-a-note.png" is a picture called "Deleting a note", taken on a phone. */
function title(file: string): string {
  const [, device = '', name = ''] = /^([a-z]+)-(.*)\.png$/.exec(file) ?? [];
  const words = name.replaceAll('-', ' ');
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}${device === 'desktop' ? '' : ` (${device})`}`;
}

const screens: Section = () => {
  const { PICTURES, PICTURES_ADDRESS } = process.env;
  const markdown = PICTURES && PICTURES_ADDRESS ? showPictures(PICTURES, PICTURES_ADDRESS) : null;
  return markdown ? { markdown } : null;
};

export const sections: Section[] = [screens];
