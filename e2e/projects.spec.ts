import { test, expect } from '@playwright/test';

test('all five projects are listed with taglines visible while collapsed', async ({ page }) => {
  await page.goto('/');
  const rows = page.getByTestId('project-row');
  await expect(rows).toHaveCount(5);
  await expect(
    page.getByText('Studentischer Verein für Quantitative Finance in Tübingen.'),
  ).toBeVisible();
});

test('a row expands and collapses, and its panel leaves the a11y tree when closed', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: /Tiny Mixture-of-Experts LLM/ });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText(/läuft ein Mixture-of-Experts-Block dreimal durch/)).toBeHidden();

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText(/läuft ein Mixture-of-Experts-Block dreimal durch/)).toBeVisible();

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText(/läuft ein Mixture-of-Experts-Block dreimal durch/)).toBeHidden();
});

test('opening a row closes the previously open row', async ({ page }) => {
  await page.goto('/');
  const moeTrigger = page.getByRole('button', { name: /Tiny Mixture-of-Experts LLM/ });
  const assistTrigger = page.getByRole('button', { name: /Assist/ });

  await moeTrigger.click();
  await expect(moeTrigger).toHaveAttribute('aria-expanded', 'true');

  await assistTrigger.click();
  await expect(assistTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(moeTrigger).toHaveAttribute('aria-expanded', 'false');
});

test('a project with a repo shows a link, one without shows the pending note', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /HackTheLaw: mike t-AI-son/ }).click();
  await expect(page.getByRole('link', { name: /Repository/ })).toHaveAttribute(
    'href',
    'https://github.com/ArminBurkhardt/HackTheLaw',
  );

  await page.getByRole('button', { name: /Tiny Mixture-of-Experts LLM/ }).click();
  await expect(
    page.getByText(
      'Der Haupttrainingslauf wird vorbereitet und das Repository folgt danach.',
    ),
  ).toBeVisible();
});

test('rows are operable by keyboard', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: /Tiny Mixture-of-Experts LLM/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('external project links are safely targeted', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Tübingen Quant Society/ }).click();
  const link = page.getByRole('link', { name: /Website/ });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
});
