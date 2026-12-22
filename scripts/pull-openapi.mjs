// Copies the API's documentation from the repo next to this one. The copy is committed, so this repo
// builds on its own and every PR shows which API it was written against.
import { copyFile } from 'node:fs/promises';

const source = new URL('../../arche-api/openapi.json', import.meta.url);
try {
  await copyFile(source, new URL('../openapi.json', import.meta.url));
} catch (error) {
  console.error(`Could not read ${source.pathname}. Clone arche-api next to this repo.`);
  throw error;
}
