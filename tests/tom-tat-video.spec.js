// Khối tóm tắt, khối video hiện tượng thực tế trong bài, và phần giới thiệu kho trên trang chủ.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC, url, canhGac } from './chung.js';

const BAI = path.join(GOC, 'animations/kenh-sofar/index.html');
const BAI_EN = path.join(GOC, 'animations/chu-ky-trieu-18-6-nam-en/index.html');
const cho = (page) => page.waitForFunction(() => window.HMO && window.HMO.trangThai().idCanh);

test('tóm tắt hiện ba mục ở đầu khung giải thích, gập khi sang cảnh 2', async ({ page }) => {
  const { loi } = await canhGac(page);
  await page.goto(url(BAI)); await cho(page);
  const hop = page.locator('#hmo-tom-tat');
  await expect(hop).toHaveAttribute('open', '');
  await expect(hop.locator('h3')).toHaveText(['Kiến thức', 'Kỹ năng', 'Ứng dụng']);
  await page.evaluate(() => window.HMO.denCanh(1));
  await expect(hop).not.toHaveAttribute('open', '');
  await expect(page.locator('#hmo-video')).toBeHidden(); // file:// không tải danh sách video
  expect(loi).toEqual([]);
});

test('bản tiếng Anh: tiêu đề tóm tắt bằng tiếng Anh', async ({ page }) => {
  await canhGac(page);
  await page.goto(url(BAI_EN)); await cho(page);
  await expect(page.locator('#hmo-tom-tat summary')).toHaveText('Learning goals');
  await expect(page.locator('#hmo-tom-tat h3')).toHaveText(['Knowledge', 'Skills', 'Applications']);
});

test('video thực tế: đọc video-lien-quan.json qua mạng, bỏ link không phải YouTube', async ({ page }) => {
  const GOC_WEB = 'https://kho.test/';
  const du = { video: { 'chu-ky-trieu-18-6-nam': [
    { url: 'https://youtu.be/dQw4w9WgXcQ?t=1m35s', tieuDe: 'Video một', ngonNgu: 'en', ghiChu: 'Xem đoạn đầu' },
    { url: 'https://example.com/watch?v=dQw4w9WgXcQ', tieuDe: 'Không phải YouTube' },
    { url: 'https://www.youtube.com/watch?v=abcdefghijk', tieuDe: 'Video hai', ngonNgu: 'vi' },
  ] } };
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u === GOC_WEB + 'animations/chu-ky-trieu-18-6-nam-en/index.html') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(BAI_EN) });
    if (u.startsWith(GOC_WEB + 'video-lien-quan.json')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify(du) });
    if (/^(data|blob|about):/.test(u)) return r.continue();
    return r.abort();
  });
  await page.goto(GOC_WEB + 'animations/chu-ky-trieu-18-6-nam-en/index.html'); await cho(page);
  const khoi = page.locator('#hmo-video');
  await expect(khoi).toBeVisible();
  await expect(khoi.locator('h3')).toHaveText('Real-world videos');
  await expect(page.locator('#hmo-tom-tat + #hmo-video')).toHaveCount(1); // ngay dưới Tóm tắt bài, trên phần giải thích
  const muc = khoi.locator('.hmo-video-muc');
  await expect(muc).toHaveCount(2);
  const link = muc.first().locator('figcaption a');
  await expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=95s');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
  await expect(muc.first()).toContainText('English');
  // Bấm ảnh bìa: nhúng trình phát ngay trong bài, đúng giây bắt đầu
  await muc.first().locator('.hmo-video-phat').click();
  await expect(muc.first().locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?.*start=95/);
  await expect(muc.nth(1).locator('iframe')).toHaveCount(0);
});

test('video thực tế: bài chưa có video thì khối vẫn hiện, ghi chưa có video', async ({ page }) => {
  const GOC_WEB = 'https://kho.test/';
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u === GOC_WEB + 'animations/chu-ky-trieu-18-6-nam-en/index.html') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(BAI_EN) });
    if (u.startsWith(GOC_WEB + 'video-lien-quan.json')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ video: {} }) });
    if (/^(data|blob|about):/.test(u)) return r.continue();
    return r.abort();
  });
  await page.goto(GOC_WEB + 'animations/chu-ky-trieu-18-6-nam-en/index.html'); await cho(page);
  const khoi = page.locator('#hmo-video');
  await expect(khoi).toBeVisible();
  await expect(khoi.locator('.hmo-video-rong')).toHaveText('No real-world videos for this lesson yet.');
  await expect(khoi.locator('.hmo-video-muc')).toHaveCount(0);
});

test('video thực tế: tải danh sách lỗi thì khối vẫn hiện, báo lỗi thay vì ẩn đi', async ({ page }) => {
  const GOC_WEB = 'https://kho.test/';
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u === GOC_WEB + 'animations/kenh-sofar/index.html') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(BAI) });
    if (u.startsWith(GOC_WEB + 'video-lien-quan.json')) return r.fulfill({ status: 404, body: '' });
    if (/^(data|blob|about):/.test(u)) return r.continue();
    return r.abort();
  });
  await page.goto(GOC_WEB + 'animations/kenh-sofar/index.html?che-do=tu-hoc'); await cho(page);
  await expect(page.locator('#hmo-video .hmo-video-rong')).toHaveText(/Chưa tải được danh sách video/);
  await expect(page.locator('#hmo-nut-video')).toHaveText('Video');
});

test('nút Video trên thanh điều khiển: chuyển sang chế độ tự học và cuộn tới khối video', async ({ page }) => {
  const GOC_WEB = 'https://kho.test/';
  const du = { video: { 'kenh-sofar': [{ url: 'https://www.youtube.com/watch?v=abcdefghijk', tieuDe: 'Video một', ngonNgu: 'en' }] } };
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u === GOC_WEB + 'animations/kenh-sofar/index.html') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(BAI) });
    if (u.startsWith(GOC_WEB + 'video-lien-quan.json')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify(du) });
    if (/^(data|blob|about):/.test(u)) return r.continue();
    return r.abort();
  });
  await page.goto(GOC_WEB + 'animations/kenh-sofar/index.html?che-do=trinh-chieu'); await cho(page);
  const nut = page.locator('#hmo-nut-video');
  await expect(nut).toHaveText('Video (1)');
  await nut.click();
  await expect.poll(() => page.evaluate(() => window.HMO.trangThai().cheDo)).toBe('tu-hoc');
  await expect(page.locator('#hmo-video')).toBeInViewport();
});

test('trang chủ: phần Giới thiệu kho học liệu và mục Tóm tắt bài trên thẻ', async ({ page }) => {
  const { loi } = await canhGac(page);
  await page.goto(url(path.join(GOC, 'index.html')));
  await expect(page.locator('#gioi h2')).toHaveText('Giới thiệu kho học liệu');
  await expect(page.locator('#gioi h2')).toBeInViewport(); // giới thiệu nằm ngay đầu trang, trên danh sách bài
  await expect(page.locator('#hocL li')).toHaveCount(3);
  await expect(page.locator('#cds button').first()).toBeVisible();
  await expect(page.locator('#video')).toHaveCount(0); // video nằm trong từng bài, không đặt trên trang chủ
  const the = page.locator('.the', { hasText: 'Kênh SOFAR' });
  const hoc = the.locator('details.hoc');
  await hoc.locator('summary').click();
  await expect(hoc).toHaveAttribute('open', '');
  await expect(hoc.locator('b')).toHaveText(['Kiến thức', 'Kỹ năng', 'Ứng dụng']);
  expect(page.url()).toMatch(/index\.html$/); // bấm mục gập không mở bài
  await page.locator('#nn button[data-nn=en]').click();
  await expect(page.locator('#gioi h2')).toHaveText('About the library');
  await page.locator('#cds button', { hasText: 'Ocean acoustics' }).click();
  await expect(page.locator('#luoi .the')).toHaveCount(1);
  expect(loi).toEqual([]);
});
