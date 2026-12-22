import { randomUUID } from 'node:crypto';
import { type APIRequestContext, type Page, test as base, expect } from '@playwright/test';

/** Every test also fails when the page logs an error or throws, whatever else it was looking at. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      // Chrome logs every refused request itself. Tests that expect one check what the screen says.
      if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
        problems.push(message.text());
    });
    await use(page);
    expect(problems, 'errors in the browser console').toEqual([]);
  },
});
export { expect };

/** Somebody new every time, so tests never see each other's notes and can run side by side. */
export const newEmail = () => `${randomUUID()}@example.com`;

export async function signIn(page: Page, email = newEmail()): Promise<string> {
  // Already there after signing out. Loading the page again would hide anything left over in memory.
  if (!page.url().endsWith('/sign-in')) await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Notes' })).toBeVisible();
  return email;
}

/** Fills an account through the API, for tests that need more notes than anybody wants to type. */
export async function giveNotes(request: APIRequestContext, email: string, titles: string[]) {
  const session = await request.post('/api/local/sign-in', { data: { email } });
  const { token } = (await session.json()) as { token: string };
  for (const title of titles) {
    const response = await request.post('/api/v1/notes', {
      headers: { authorization: `Bearer ${token}` },
      data: { title },
    });
    expect(response.status()).toBe(201);
  }
}

export const notes = (page: Page) => page.getByRole('main').getByRole('listitem');

export async function writeNote(page: Page, title: string, text = '') {
  await page.getByRole('button', { name: 'New note' }).click();
  const dialog = page.getByRole('dialog', { name: 'New note' });
  await dialog.getByLabel('Title').fill(title);
  await dialog.getByLabel('Text').fill(text);
  await dialog.getByRole('button', { name: 'Save note' }).click();
  await expect(dialog).toBeHidden();
}
