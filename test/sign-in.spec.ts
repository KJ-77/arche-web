import { expect, notes, picture, signIn, test, writeNote } from './app';

test('a signed-out visitor signs in first, then lands on the page they asked for', async ({ page }) => {
  await page.goto('/some/old/link');
  await expect(page).toHaveURL('/sign-in');
  await picture(page, 'signing in');
  await page.getByLabel('Email').fill('visitor@example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/some/old/link');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await picture(page, 'page not found');
});

test('after signing out, the next person sees none of the last one’s notes', async ({ page }) => {
  await signIn(page);
  await writeNote(page, 'Only for me');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/sign-in');

  await signIn(page);
  await expect(page.getByText('No notes yet')).toBeVisible();
  await expect(page.getByText('Only for me')).toBeHidden();
});

test('when a session ends, the app asks to sign in again', async ({ page }) => {
  const email = await signIn(page);
  await writeNote(page, 'Still here');
  // From now on the API gets a token it doesn't accept, as it would once this one expires.
  await page.route('**/api/v1/**', (route) =>
    route.continue({ headers: { ...route.request().headers(), authorization: 'Bearer expired' } }),
  );
  await page.reload();
  await expect(page).toHaveURL('/sign-in');

  await page.unrouteAll();
  await signIn(page, email);
  await expect(notes(page)).toHaveText(/Still here/);
});
