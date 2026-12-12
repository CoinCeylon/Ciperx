import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('student claims once, merchant redeems once, audit excludes private data, and state survives reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Care, with dignity.' })).toBeVisible();
  await mkdir('docs/screenshots', { recursive: true });
  await page.screenshot({ path: 'docs/screenshots/overview.png', fullPage: true });
  await page.getByRole('button', { name: 'My AidPass', exact: false }).first().click();
  await page.getByRole('button', { name: 'Check eligibility & claim voucher' }).click();
  await expect(page.getByRole('heading', { name: 'Your voucher is here.' })).toBeVisible();
  await page.getByRole('button', { name: /Try claiming again/ }).click();
  await expect(page.getByRole('alert')).toContainText('already claimed');
  await page.getByRole('button', { name: 'Dismiss notification' }).click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: 'docs/screenshots/private-pass.png', fullPage: true });
  await page.getByRole('button', { name: 'Redeem at canteen' }).click();
  await page.getByRole('button', { name: 'Verify & redeem' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Meal voucher redeemed' })).toBeVisible();
  await page.getByRole('button', { name: 'Verify & redeem' }).click();
  await expect(page.getByRole('alert')).toContainText('already redeemed');
  await page.getByRole('button', { name: 'Public audit', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'The impact is public.' })).toBeVisible();
  await expect(page.getByRole('table')).toContainText('Meal voucher redeemed');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export public audit' }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  if (stream) for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const report = JSON.parse(Buffer.concat(chunks).toString());
  expect(report.claimed).toBe(1);
  expect(report.redeemed).toBe(1);
  expect(report.mode).toBe('sandbox');
  const session = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('aidpass:sandbox:v1')!),
  );
  const publicText = JSON.stringify(report);
  for (const student of session.students) {
    expect(publicText).not.toContain(student.secret);
    expect(publicText).not.toContain(student.voucher);
    expect(publicText).not.toContain(student.name);
  }
  await page.reload();
  await page.getByRole('button', { name: 'Public audit', exact: true }).click();
  await expect(page.getByRole('table')).toContainText('Meal voucher redeemed');
  expect(errors).toEqual([]);
});

test('issuer opens a fresh round and unapproved applicant fails', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Care, with dignity.' })).toBeVisible();
  await page.getByRole('button', { name: 'Issuer desk', exact: true }).click();
  await page.getByRole('button', { name: 'New round' }).click();
  await page.getByLabel('Meal voucher capacity').fill('2');
  await page.getByRole('button', { name: 'Create empty round' }).click();
  await page.getByRole('button', { name: 'Approve credential', exact: true }).first().click();
  await page.getByRole('button', { name: 'Open round', exact: true }).click();
  await page.getByRole('button', { name: 'My AidPass', exact: false }).first().click();
  await page.getByLabel('Demonstration credential').selectOption('unregistered');
  await page.getByRole('button', { name: 'Check eligibility & claim voucher' }).click();
  await expect(page.getByRole('alert')).toContainText('not in the approved');
  await page.getByLabel('Demonstration credential').selectOption('nethmi');
  await page.getByRole('button', { name: 'Check eligibility & claim voucher' }).click();
  await expect(page.getByRole('heading', { name: 'Your voucher is here.' })).toBeVisible();
});

test('mobile navigation works without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Care, with dignity.' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({ path: 'docs/screenshots/mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'My AidPass', exact: false }).first().click();
  await expect(page.getByRole('heading', { name: 'Your care. Your privacy.' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
