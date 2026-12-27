import { expect, giveNotes, newEmail, notes, picture, signIn, test, writeNote } from './app';

test('pressing New note opens a dialog, and saving puts the note at the top', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('No notes yet')).toBeVisible();
  await picture(page, 'no notes yet');
  await writeNote(page, 'Groceries', 'Milk\nEggs');
  await writeNote(page, 'Call the bank');
  await expect(notes(page)).toHaveText([/Call the bank/, /Groceries\s*Milk\s*Eggs/]);
  await picture(page, 'two notes');

  await page.reload();
  await expect(notes(page), 'they were really saved').toHaveCount(2);
});

test('a note needs a title', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'New note' }).click();
  const dialog = page.getByRole('dialog', { name: 'New note' });
  for (const title of ['', '   ']) {
    await dialog.getByLabel('Title').fill(title);
    await dialog.getByRole('button', { name: 'Save note' }).click();
    await expect(dialog.getByLabel('Title')).toBeFocused();
    await expect(dialog).toBeVisible();
  }
});

test('editing opens the note as it is, and shows the change once saved', async ({ page }) => {
  await signIn(page);
  await writeNote(page, 'Groceries', 'Milk');
  await page.getByRole('button', { name: 'Edit Groceries' }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit note' });
  await expect(dialog.getByLabel('Title')).toHaveValue('Groceries');
  await expect(dialog.getByLabel('Text')).toHaveValue('Milk');
  await picture(page, 'editing a note');

  await dialog.getByLabel('Title').fill('Groceries for Sunday');
  await dialog.getByRole('button', { name: 'Save note' }).click();
  await expect(dialog).toBeHidden();
  await expect(notes(page)).toHaveText(/Groceries for Sunday\s*Milk/);
});

test('deleting asks first, and "Keep it" keeps it', async ({ page }) => {
  await signIn(page);
  await writeNote(page, 'Old plan');
  const question = page.getByRole('alertdialog', { name: 'Delete this note?' });

  await page.getByRole('button', { name: 'Delete Old plan' }).click();
  await expect(question).toContainText('“Old plan” will be gone for good.');
  await picture(page, 'deleting a note');
  await question.getByRole('button', { name: 'Keep it' }).click();
  await expect(question).toBeHidden();
  await expect(notes(page)).toHaveCount(1);

  await page.getByRole('button', { name: 'Delete Old plan' }).click();
  await question.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByText('No notes yet')).toBeVisible();
  await page.reload();
  await expect(page.getByText('No notes yet'), 'it is really gone').toBeVisible();
});

test('older notes load when asked for, each of them once', async ({ page, request }) => {
  const email = newEmail();
  const titles = Array.from({ length: 25 }, (_, index) => `Note ${index + 1}`);
  await giveNotes(request, email, titles);
  await signIn(page, email);
  await expect(notes(page)).toHaveCount(20);
  await page.getByRole('button', { name: 'Show older notes' }).click();
  await expect(notes(page).getByRole('heading')).toHaveText(titles.toReversed());
  await expect(page.getByRole('button', { name: 'Show older notes' })).toBeHidden();
});

test('without a connection, saving says so and keeps what was typed', async ({ page, context }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'New note' }).click();
  const dialog = page.getByRole('dialog', { name: 'New note' });
  await dialog.getByLabel('Title').fill('Written on the bus');
  await context.setOffline(true);
  await dialog.getByRole('button', { name: 'Save note' }).click();
  await expect(dialog.getByRole('alert')).toContainText('could not reach the server');
  await picture(page, 'saving without a connection');
  await expect(dialog.getByLabel('Title')).toHaveValue('Written on the bus');

  await context.setOffline(false);
  await dialog.getByRole('button', { name: 'Save note' }).click();
  await expect(notes(page)).toHaveText(/Written on the bus/);
});

test('when the notes can’t load, there is a way to try again', async ({ page }) => {
  await signIn(page);
  await writeNote(page, 'Safe and sound');
  await page.route('**/api/v1/notes*', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('could not reach the server');
  await picture(page, 'notes that would not load');

  await page.unrouteAll();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(notes(page)).toHaveText(/Safe and sound/);
});
