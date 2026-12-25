import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  buildOutputFilename,
  computeCanvasTransform,
  formatBytes,
  formatDelta,
  isSupportedImageFile,
  normalizeHexColor,
} from './canvasMath';
import { buildZipBytes, computeCrc32 } from './zipBuilder';
import { buildStandaloneHtml } from './standaloneHtml';

test('fixed mode expands canvas centered on middle anchor', () => {
  const result = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1000,
    targetHeight: 1000,
    anchor: 'mc',
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 1000);
  assert.equal(result.outHeight, 1000);
  assert.equal(result.dx, 100);
  assert.equal(result.dy, 200);
  assert.equal(result.padLeft, 100);
  assert.equal(result.padRight, 100);
  assert.equal(result.padTop, 200);
  assert.equal(result.padBottom, 200);
});

test('fixed mode crops canvas using bottom-right anchor', () => {
  const result = computeCanvasTransform(1200, 800, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 800,
    targetHeight: 500,
    anchor: 'br',
  });
  assert.equal(result.valid, true);
  assert.equal(result.dx, -400);
  assert.equal(result.dy, -300);
  assert.equal(result.cropLeft, 400);
  assert.equal(result.cropTop, 300);
  assert.equal(result.cropRight, 0);
  assert.equal(result.cropBottom, 0);
});

test('fixed mode rejects zero or negative target dimensions', () => {
  const result = computeCanvasTransform(500, 500, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 0,
    targetHeight: 500,
  });
  assert.equal(result.valid, false);
  assert.equal(result.errorCode, 'invalid_dimensions');
});

test('relative mode supports mixed expand and crop margins', () => {
  const result = computeCanvasTransform(500, 400, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: {
      top: 50,
      right: -100,
      bottom: 20,
      left: 30,
      linked: false,
    },
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 430);
  assert.equal(result.outHeight, 470);
  assert.equal(result.dx, 30);
  assert.equal(result.dy, 50);
  assert.equal(result.cropRight, 100);
  assert.equal(result.padLeft, 30);
});

test('relative mode rejects crops that exceed image size', () => {
  const result = computeCanvasTransform(200, 200, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: -150, right: 0, bottom: -50, left: 0, linked: false },
  });
  assert.equal(result.valid, false);
  assert.equal(result.errorCode, 'crop_exceeds_image');
});

test('buildOutputFilename handles original, png, and webp conversions cleanly', () => {
  assert.equal(
    buildOutputFilename('photo.png', 'image/png', 'original', '_canvas'),
    'photo_canvas.png'
  );
  assert.equal(
    buildOutputFilename('sticker.webp', 'image/webp', 'png', '-out'),
    'sticker-out.png'
  );
  assert.equal(
    buildOutputFilename('hero:banner.png', 'image/png', 'webp', ''),
    'hero_banner.webp'
  );
});

test('isSupportedImageFile accepts only PNG and WEBP', () => {
  assert.equal(isSupportedImageFile({ name: 'a.png', type: 'image/png' }), 'image/png');
  assert.equal(isSupportedImageFile({ name: 'b.WEBP', type: '' }), 'image/webp');
  assert.equal(isSupportedImageFile({ name: 'c.jpg', type: 'image/jpeg' }), null);
  assert.equal(isSupportedImageFile({ name: 'd.svg', type: 'image/svg+xml' }), null);
});

test('format helpers and hex normalizer behave accurately', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatDelta(40), '+40');
  assert.equal(formatDelta(-20), '-20');
  assert.equal(formatDelta(0), '0');
  assert.equal(normalizeHexColor('#abc'), '#AABBCC');
  assert.equal(normalizeHexColor('invalid', '#000000'), '#000000');
});

test('CRC32 matches standard IEEE test vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipBytes writes valid PKZIP structure and deduplicates duplicate names', () => {
  const enc = new TextEncoder();
  const zip = buildZipBytes([
    { name: 'img.png', data: enc.encode('hello') },
    { name: 'img.png', data: enc.encode('world') },
  ]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // First local header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // EOCD signature at end - 22 bytes PK\x05\x06
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  // Total entries = 2
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);
  // Contains deduplicated second filename
  const zipText = new TextDecoder('latin1').decode(zip);
  assert.ok(zipText.includes('img.png'));
  assert.ok(zipText.includes('img-2.png'));
});

test('ratio mode expands canvas to locked 1:1 aspect ratio', () => {
  const result = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1,
    ratioHeight: 1,
    ratioFit: 'expand',
    ratioAdjust: 0,
    anchor: 'mc',
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 800);
  assert.equal(result.outHeight, 800);
  assert.equal(result.dx, 0);
  assert.equal(result.dy, 100);
  assert.equal(result.padTop, 100);
  assert.equal(result.padBottom, 100);
});

test('ratio mode crops canvas inward to locked 16:9 aspect ratio with top anchor', () => {
  const result = computeCanvasTransform(1000, 1000, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 16,
    ratioHeight: 9,
    ratioFit: 'crop',
    ratioAdjust: 0,
    anchor: 'tc',
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 1000);
  assert.equal(result.outHeight, 563);
  assert.equal(result.dx, 0);
  assert.equal(result.dy, 0);
  assert.equal(result.cropBottom, 437);
});

test('ratio mode proportional +/- adjust preserves aspect ratio', () => {
  const result = computeCanvasTransform(800, 800, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 4,
    ratioHeight: 5,
    ratioFit: 'expand',
    ratioAdjust: 200,
    anchor: 'mc',
  });
  assert.equal(result.valid, true);
  // Base expand for 800x800 to 4:5 -> 800x1000, +200 width -> 1000x1250 (exact 4:5)
  assert.equal(result.outWidth, 1000);
  assert.equal(result.outHeight, 1250);
});

test('ratio mode rejects zero ratio inputs or excessive negative adjust', () => {
  const zeroRatio = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 0,
    ratioHeight: 9,
  });
  assert.equal(zeroRatio.valid, false);
  assert.equal(zeroRatio.errorCode, 'invalid_dimensions');

  const tooSmall = computeCanvasTransform(400, 400, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1,
    ratioHeight: 1,
    ratioFit: 'expand',
    ratioAdjust: -450,
  });
  assert.equal(tooSmall.valid, false);
  assert.equal(tooSmall.errorCode, 'crop_exceeds_image');
});

test('ratio mode supports decimal Open Graph 1.91:1 and 3:1 banner presets', () => {
  const og = computeCanvasTransform(1200, 628, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1.91,
    ratioHeight: 1,
    ratioFit: 'expand',
    ratioAdjust: 0,
    anchor: 'mc',
  });
  assert.equal(og.valid, true);
  assert.equal(og.outWidth, 1200);
  assert.equal(og.outHeight, 628);

  const banner = computeCanvasTransform(1200, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 3,
    ratioHeight: 1,
    ratioFit: 'crop',
    ratioAdjust: 0,
    anchor: 'mc',
  });
  assert.equal(banner.valid, true);
  assert.equal(banner.outWidth, 1200);
  assert.equal(banner.outHeight, 400);
});

test('standalone offline HTML is self-contained with zero external URLs', () => {
  const html = buildStandaloneHtml();
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('CanvasFrame'));
  assert.ok(html.includes('buildZip'));
  assert.ok(html.includes('modeRatio'));
  assert.ok(html.includes('1.91:1'));
  assert.ok(html.includes('3:1'));
  assert.ok(!html.includes('https://'));
  assert.ok(!html.includes('http://'));
});
