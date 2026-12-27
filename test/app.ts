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

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const accounts = new Map<string, number>();
/**
 * Somebody new for every test, so they never see each other's notes and can run side by side. The same
 * address on every run, because it's on the pictures. The database is always new, so nobody has it yet.
 */
export function newEmail(): string {
  const { title, testId } = test.info();
  const count = (accounts.get(testId) ?? 0) + 1;
  accounts.set(testId, count);
  return `${slug(title).slice(0, 40)}-${count}@example.com`;
}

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

/**
 * Takes a picture of the screen, for the report on the pull request. It shows the screens that look different
 * from main, so take one wherever a person would want to see the result. The name becomes its title there.
 */
export async function picture(page: Page, name: string) {
  const { project } = test.info();
  await page.screenshot({
    path: `${project.outputDir}/pictures/${project.name}-${slug(name)}.png`,
    animations: 'disabled',
    scale: 'css',
    // Today's date, and messages that come and go, would make every picture look like a change.
    style: 'time, [data-sonner-toaster] { visibility: hidden }',
  });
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
