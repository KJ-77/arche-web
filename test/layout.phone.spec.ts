import { expect, picture, signIn, test, writeNote } from './app';

test('nothing runs off a phone screen, not even a very long word', async ({ page }) => {
  await signIn(page);
  await writeNote(page, 'W'.repeat(200), 'M'.repeat(400));
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);
  await picture(page, 'a very long note');

  await page.getByRole('button', { name: /^Delete W/ }).click();
  const question = page.getByRole('alertdialog');
  await expect(question.getByRole('button', { name: 'Delete note' })).toBeInViewport({ ratio: 1 });
  await expect(question.getByRole('button', { name: 'Keep it' })).toBeInViewport({ ratio: 1 });
  await picture(page, 'deleting a very long note');
});
