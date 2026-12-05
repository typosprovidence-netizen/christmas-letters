import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { blankDraft, encodeLetter } from '../src/letter';

async function expectNoOverflow(page: Page) {
  const horizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(horizontalOverflow).toBeLessThanOrEqual(1);
}

test('writes, previews, seals, copies, opens in a separate tab and replies', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => { throw new Error('Clipboard blocked'); } },
    });
    Object.defineProperty(document, 'execCommand', { value: () => false });
  });
  await page.goto('./');
  await expect(page.locator('.hero-photo img')).toHaveJSProperty('naturalWidth', 1440);
  await page.getByRole('link', { name: '写一封圣诞来信' }).click();
  await page.getByRole('button', { name: '封装这封信' }).click();
  await expect(page.getByRole('alert')).toContainText('请先');

  const body = '愿你冬天有热茶 ☕\n\n<em>原样保留</em> # & ?';
  await page.getByLabel('写给').fill('阿雪');
  await page.getByLabel('信件正文').fill(body);
  await page.getByLabel('落款').fill('小冬');
  await page.getByRole('checkbox', { name: '为正文加上烫金' }).check();
  const preview = page.getByRole('region', { name: '信纸预览' });
  await expect(preview.locator('.paper-body')).toHaveClass(/foil-on-paper/);
  await expect(preview.locator('.paper-body')).toHaveText(body);
  await expect(preview.locator('em')).toHaveCount(0);
  await page.getByRole('button', { name: '封装这封信' }).click();
  await page.getByRole('radio', { name: '蜡烛' }).check();
  await page.getByRole('button', { name: '封好来信' }).click();

  const share = page.getByLabel('专属来信链接');
  await expect(share).toBeVisible();
  const url = await share.inputValue();
  expect(new URL(url).pathname).toBe(new URL(page.url()).pathname);
  expect(new URL(url).search).toBe('');
  expect(new URL(url).hash).toMatch(/^#letter=/);
  await page.getByRole('button', { name: '复制链接' }).click();
  await expect(page.getByRole('status')).toContainText('链接已选中');
  expect(await share.evaluate((input: HTMLInputElement) => input.selectionEnd)).toBe(url.length);

  const recipient = await context.newPage();
  await recipient.emulateMedia({ reducedMotion: 'reduce' });
  await recipient.goto(url);
  await expect(recipient.getByText('寄自 小冬')).toBeVisible();
  await expect(recipient.getByRole('article')).toHaveCount(0);
  await recipient.getByRole('button', { name: '拆开火漆' }).click();
  await expect(recipient.locator('.receive-page')).toHaveAttribute('data-phase', 'read', { timeout: 1_000 });
  await expect(recipient.getByRole('article').locator('.paper-body')).toHaveText(body);
  await expect(recipient.getByRole('article').locator('em')).toHaveCount(0);
  await expect(recipient.getByRole('button', { name: '熄灭烛光' })).toBeVisible();
  await recipient.getByRole('link', { name: '给寄信人回信' }).click();
  await expect(recipient.getByLabel('写给')).toHaveValue('小冬');
  await expect(recipient.getByLabel('信件正文')).toHaveValue('');
});

test('opens the signed public letter with the full animation, then toggles the candle', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: '这里也有一封写给你的信' }).click();
  await expect(page.getByText('来自创作者 typos')).toBeVisible();
  const receive = page.locator('.receive-page');
  await expect(receive).toHaveAttribute('data-phase', 'closed');
  const wax = page.getByRole('button', { name: '拆开火漆' });
  await wax.focus();
  await wax.press('Enter');
  await expect(receive).toHaveAttribute('data-phase', 'opening');
  await expect(page.locator('.envelope-flap')).toHaveCSS('animation-name', 'flap-open');
  await expect(page.locator('.envelope-insert')).toHaveCSS('animation-name', 'paper-extract');
  await expect(receive).toHaveAttribute('data-phase', 'read', { timeout: 3200 });
  await expect(page.getByRole('article')).toContainText('—— typos');
  await expect(page.getByRole('heading', { name: '一封冬日公开信' })).toBeFocused();
  await page.getByRole('button', { name: '熄灭烛光' }).click();
  await expect(page.locator('.site')).not.toHaveClass(/site-warm/);
  await page.getByRole('button', { name: '点亮烛光' }).click();
  await expect(page.locator('.site')).toHaveClass(/site-warm/);
});

test('skips motion and restores the reading page immediately', async ({ page }) => {
  await page.goto('./#winter-letter');
  await page.getByRole('button', { name: '跳过动画' }).click();
  await expect(page.locator('.receive-page')).toHaveAttribute('data-phase', 'read');
  await expect(page.getByRole('article')).toContainText('圣诞快乐。');
});

test('enables browser sharing when available and copies the author nickname', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async ({ url }: ShareData) => { document.body.dataset.share = url; },
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text: string) => { document.body.dataset.clipboard = text; } },
    });
  });
  await page.goto('./#write');
  await page.getByLabel('信件正文').fill('圣诞快乐');
  await page.getByRole('button', { name: '封装这封信' }).click();
  await page.getByRole('button', { name: '封好来信' }).click();
  const url = await page.getByLabel('专属来信链接').inputValue();
  await page.getByRole('button', { name: '分享来信' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-share', url);
  await page.getByRole('button', { name: '复制链接' }).click();
  await expect(page.getByRole('status')).toHaveText('链接已复制。');
  await expect(page.locator('body')).toHaveAttribute('data-clipboard', url);
  await page.getByRole('link', { name: '关于作品' }).click();
  await expect(page.getByRole('img', { name: 'typos 的圣诞帽像素头像' })).toBeVisible();
  await page.getByRole('button', { name: '复制昵称' }).click();
  await expect(page.getByRole('status')).toHaveText('昵称已复制。');
  await expect(page.locator('body')).toHaveAttribute('data-clipboard', 'typos');
});

test('shows friendly states for a damaged link and an expired letter', async ({ page }) => {
  await page.goto('./#letter=%broken');
  await expect(page.getByRole('heading', { name: '这封来信暂时打不开' })).toBeVisible();
  const expired = encodeLetter({ ...blankDraft, v: 1, body: '冬至快乐', expiresAt: 1 });
  await page.goto('./' + expired);
  await expect(page.getByRole('heading', { name: '这封来信已过期' })).toBeVisible();
});

for (const width of [360, 375, 390, 430, 1440]) {
  test(`keeps landing, composition and long Chinese letters readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.getByRole('heading', { name: '圣诞来信' })).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    await expectNoOverflow(page);
    await page.getByRole('link', { name: '写一封圣诞来信' }).click();
    const body = '冬天里的一点温暖。'.repeat(310) + '\n\n' + 'December'.repeat(64) + '\n\n最后一行。';
    const textarea = page.getByLabel('信件正文');
    await textarea.fill(body);
    await expect(page.locator('.paper-preview .paper-body')).toContainText('最后一行。');
    const previewHeight = await page.locator('.paper-preview').evaluate((el) => el.clientHeight);
    expect(previewHeight).toBeGreaterThan(850);
    await expectNoOverflow(page);
    await page.getByRole('button', { name: '封装这封信' }).click();
    await expectNoOverflow(page);
    await page.getByRole('button', { name: '封好来信' }).click();
    await expectNoOverflow(page);
    await page.goto(await page.getByLabel('专属来信链接').inputValue());
    await expectNoOverflow(page);
    await page.getByRole('button', { name: '拆开火漆' }).click();
    await expect(page.getByRole('article')).toContainText('最后一行。');
    await expectNoOverflow(page);
  });
}
