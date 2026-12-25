import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  buildOutputFilename,
  computeCanvasTransform,
  computeFitScalePercent,
  formatBytes,
  formatDelta,
  formatMimeLabel,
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
  assert.equal(
    buildOutputFilename('photo.png', 'image/png', 'jpeg', '_edit'),
    'photo_edit.jpg'
  );
  assert.equal(
    buildOutputFilename('portrait.jpeg', 'image/jpeg', 'original', ''),
    'portrait.jpg'
  );
});

test('isSupportedImageFile accepts PNG, WEBP, and JPG/JPEG', () => {
  assert.equal(isSupportedImageFile({ name: 'a.png', type: 'image/png' }), 'image/png');
  assert.equal(isSupportedImageFile({ name: 'b.WEBP', type: '' }), 'image/webp');
  assert.equal(isSupportedImageFile({ name: 'c.jpg', type: 'image/jpeg' }), 'image/jpeg');
  assert.equal(isSupportedImageFile({ name: 'd.JPEG', type: '' }), 'image/jpeg');
  assert.equal(isSupportedImageFile({ name: 'e.gif', type: 'image/gif' }), null);
  assert.equal(isSupportedImageFile({ name: 'f.svg', type: 'image/svg+xml' }), null);
  assert.equal(formatMimeLabel('image/png'), 'PNG');
  assert.equal(formatMimeLabel('image/webp'), 'WEBP');
  assert.equal(formatMimeLabel('image/jpeg'), 'JPG');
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

test('content scaling enlarges image proportionally around anchor in fixed mode', () => {
  const result = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1080,
    targetHeight: 1080,
    anchor: 'mc',
    contentScaleX: 150,
    contentScaleY: 999, // ignored when locked
    contentScaleLocked: true,
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 1080);
  assert.equal(result.outHeight, 1080);
  assert.equal(result.drawWidth, 1200);
  assert.equal(result.drawHeight, 900);
  assert.equal(result.scaleX, 150);
  assert.equal(result.scaleY, 150);
  assert.equal(result.dx, -60);
  assert.equal(result.dy, 90);
  assert.equal(result.cropLeft, 60);
  assert.equal(result.cropRight, 60);
  assert.equal(result.padTop, 90);
  assert.equal(result.padBottom, 90);
});

test('content scaling supports unlocked width/height percentages and validates bounds', () => {
  const unlocked = computeCanvasTransform(400, 500, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1000,
    targetHeight: 1000,
    anchor: 'bc',
    contentScaleX: 200,
    contentScaleY: 120,
    contentScaleLocked: false,
  });
  assert.equal(unlocked.valid, true);
  assert.equal(unlocked.drawWidth, 800);
  assert.equal(unlocked.drawHeight, 600);
  assert.equal(unlocked.dx, 100);
  assert.equal(unlocked.dy, 400);

  const invalid = computeCanvasTransform(400, 400, {
    ...DEFAULT_SETTINGS,
    contentScaleX: 0,
    contentScaleLocked: true,
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errorCode, 'invalid_scale');

  const tooBig = computeCanvasTransform(400, 400, {
    ...DEFAULT_SETTINGS,
    contentScaleX: 1500,
    contentScaleLocked: true,
  });
  assert.equal(tooBig.valid, false);
  assert.equal(tooBig.errorCode, 'invalid_scale');
});

test('content scaling in relative mode preserves unscaled center while keeping output size', () => {
  const result = computeCanvasTransform(400, 400, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: 20, right: 80, bottom: 20, left: 0, linked: false },
    contentScaleX: 120,
    contentScaleY: 120,
    contentScaleLocked: true,
  });
  assert.equal(result.valid, true);
  assert.equal(result.outWidth, 480);
  assert.equal(result.outHeight, 440);
  assert.equal(result.drawWidth, 480);
  assert.equal(result.drawHeight, 480);
  // left (0) + (400 - 480) / 2 = -40; top (20) + (400 - 480) / 2 = -20
  assert.equal(result.dx, -40);
  assert.equal(result.dy, -20);
});

test('computeFitScalePercent calculates subject-aware border fit without clipping', () => {
  // Badge 160..640 x 100..500 inside 800x600 transparent canvas, centered in 1080x1080
  const fitSubject = computeFitScalePercent(
    800,
    600,
    1080,
    1080,
    'mc',
    { minX: 160, minY: 100, maxX: 640, maxY: 500 },
    0.96
  );
  assert.equal(fitSubject, 216);

  // Full opaque image fallback
  const fitFull = computeFitScalePercent(800, 600, 1080, 1080, 'mc', null, 0.96);
  assert.equal(fitFull, 129);
});

test('content offset shifts placement in fixed, ratio, and relative modes', () => {
  const fixed = computeCanvasTransform(600, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1000,
    targetHeight: 1000,
    anchor: 'mc',
    contentOffsetX: 120,
    contentOffsetY: -250,
  });
  assert.equal(fixed.valid, true);
  // Base center dx=200, dy=200 -> shifted dx=320, dy=-50
  assert.equal(fixed.dx, 320);
  assert.equal(fixed.dy, -50);
  assert.equal(fixed.offsetX, 120);
  assert.equal(fixed.offsetY, -250);
  assert.equal(fixed.cropTop, 50);
  assert.equal(fixed.padLeft, 320);
  assert.equal(fixed.padRight, 80);

  const relative = computeCanvasTransform(400, 400, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: 40, right: 40, bottom: 40, left: 40, linked: true },
    contentScaleX: 120,
    contentScaleLocked: true,
    contentOffsetX: -30,
    contentOffsetY: 15,
  });
  assert.equal(relative.valid, true);
  // left 40 + (400 - 480)/2 - 30 = -30; top 40 + (400 - 480)/2 + 15 = 15
  assert.equal(relative.dx, -30);
  assert.equal(relative.dy, 15);
});

test('resize mode scales canvas and image together by percent or pixels', () => {
  const pct = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'resize',
    resizeUnit: 'percent',
    resizePercent: 50,
  });
  assert.equal(pct.valid, true);
  assert.equal(pct.outWidth, 400);
  assert.equal(pct.outHeight, 300);
  assert.equal(pct.drawWidth, 400);
  assert.equal(pct.drawHeight, 300);
  assert.equal(pct.dx, 0);
  assert.equal(pct.dy, 0);

  const pxLocked = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'resize',
    resizeUnit: 'pixels',
    resizeWidth: 1000,
    resizeHeight: 1000,
    resizeAspectLocked: true,
  });
  assert.equal(pxLocked.valid, true);
  assert.equal(pxLocked.outWidth, 1000);
  assert.equal(pxLocked.outHeight, 750);
  assert.equal(pxLocked.drawWidth, 1000);
  assert.equal(pxLocked.drawHeight, 750);

  const pxFree = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'resize',
    resizeUnit: 'pixels',
    resizeWidth: 1000,
    resizeHeight: 1000,
    resizeAspectLocked: false,
  });
  assert.equal(pxFree.valid, true);
  assert.equal(pxFree.outWidth, 1000);
  assert.equal(pxFree.outHeight, 1000);
  assert.equal(pxFree.drawWidth, 1000);
  assert.equal(pxFree.drawHeight, 1000);

  const invalidPct = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'resize',
    resizeUnit: 'percent',
    resizePercent: 0,
  });
  assert.equal(invalidPct.valid, false);
  assert.equal(invalidPct.errorCode, 'invalid_scale');

  const invalidPx = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'resize',
    resizeUnit: 'pixels',
    resizeWidth: 0,
    resizeHeight: 600,
  });
  assert.equal(invalidPx.valid, false);
  assert.equal(invalidPx.errorCode, 'invalid_dimensions');
});

test('output resize runs after Relative, Ratio, and Fixed framing without discarding added canvas', () => {
  // User scenario: height 850 + 150px bottom margin = 1000px stage, resized to 75% (750px final height)
  const relResized = computeCanvasTransform(600, 850, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: 0, right: 0, bottom: 150, left: 0, linked: false },
    outputResizeEnabled: true,
    outputResizeUnit: 'percent',
    outputResizePercent: 75,
  });
  assert.equal(relResized.valid, true);
  assert.equal(relResized.stageWidth, 600);
  assert.equal(relResized.stageHeight, 1000);
  assert.equal(relResized.padBottom, 150);
  assert.equal(relResized.outWidth, 450);
  assert.equal(relResized.outHeight, 750);
  assert.equal(relResized.outputResized, true);

  // Ratio expand 800x600 -> 1:1 (800x800 stage) -> resize locked pixels to 600x600
  const ratioResized = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1,
    ratioHeight: 1,
    ratioFit: 'expand',
    outputResizeEnabled: true,
    outputResizeUnit: 'pixels',
    outputResizeWidth: 600,
    outputResizeHeight: 600,
    outputResizeAspectLocked: true,
  });
  assert.equal(ratioResized.valid, true);
  assert.equal(ratioResized.stageWidth, 800);
  assert.equal(ratioResized.stageHeight, 800);
  assert.equal(ratioResized.padTop, 100);
  assert.equal(ratioResized.padBottom, 100);
  assert.equal(ratioResized.outWidth, 600);
  assert.equal(ratioResized.outHeight, 600);
  assert.equal(ratioResized.outputResized, true);

  // Fixed 1000x1000 stage + unlocked pixel resize 500x750
  const fixedResized = computeCanvasTransform(500, 500, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1000,
    targetHeight: 1000,
    outputResizeEnabled: true,
    outputResizeUnit: 'pixels',
    outputResizeWidth: 500,
    outputResizeHeight: 750,
    outputResizeAspectLocked: false,
  });
  assert.equal(fixedResized.valid, true);
  assert.equal(fixedResized.stageWidth, 1000);
  assert.equal(fixedResized.stageHeight, 1000);
  assert.equal(fixedResized.padLeft, 250);
  assert.equal(fixedResized.outWidth, 500);
  assert.equal(fixedResized.outHeight, 750);
  assert.equal(fixedResized.outputResized, true);

  // Disabled output resize leaves dimensions equal to Stage 1
  const disabled = computeCanvasTransform(600, 850, {
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: 0, right: 0, bottom: 150, left: 0, linked: false },
    outputResizeEnabled: false,
    outputResizePercent: 50,
  });
  assert.equal(disabled.stageHeight, 1000);
  assert.equal(disabled.outHeight, 1000);
  assert.equal(disabled.outputResized, false);

  // Validation rejects invalid Stage 2 percent or pixels
  const badPct = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'fixed',
    targetWidth: 1000,
    targetHeight: 1000,
    outputResizeEnabled: true,
    outputResizeUnit: 'percent',
    outputResizePercent: 0,
  });
  assert.equal(badPct.valid, false);
  assert.equal(badPct.errorCode, 'invalid_scale');

  const badPx = computeCanvasTransform(800, 600, {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1,
    ratioHeight: 1,
    outputResizeEnabled: true,
    outputResizeUnit: 'pixels',
    outputResizeWidth: 0,
    outputResizeHeight: 750,
  });
  assert.equal(badPx.valid, false);
  assert.equal(badPx.errorCode, 'invalid_dimensions');
});

test('standalone offline HTML is self-contained with zero external URLs', () => {
  const html = buildStandaloneHtml();
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('OTG Image Canvas Editor'));
  assert.ok(html.includes('image/jpeg'));
  assert.ok(html.includes('jpgHint'));
  assert.ok(html.includes('buildZip'));
  assert.ok(html.includes('modeRatio'));
  assert.ok(html.includes('modeResize'));
  assert.ok(html.includes('outputResizeWrap'));
  assert.ok(html.includes('userPresetsWrap'));
  assert.ok(html.includes('scaleLockBtn'));
  assert.ok(html.includes('fitContentBtn'));
  assert.ok(html.includes('offsetX'));
  assert.ok(html.includes('offsetY'));
  assert.ok(html.includes('1.91:1'));
  assert.ok(html.includes('3:1'));
  assert.ok(!html.includes('https://'));
  assert.ok(!html.includes('http://'));
});
