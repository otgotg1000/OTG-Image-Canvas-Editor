import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_SETTINGS } from './canvasMath';
import {
  deleteUserPreset,
  formatPresetSummary,
  parseUserPresets,
  sanitizeSettings,
  settingsEqualForPreset,
  upsertUserPreset,
} from './presets';

test('upsertUserPreset creates new preset with deep-cloned settings and updates by case-insensitive name', () => {
  const custom = {
    ...DEFAULT_SETTINGS,
    mode: 'relative' as const,
    margins: { top: 0, right: 0, bottom: 150, left: 0, linked: false },
    outputResizeEnabled: true,
    outputResizeUnit: 'percent' as const,
    outputResizePercent: 75,
  };

  const first = upsertUserPreset([], '  Story Pad +75%  ', custom, 1000);
  assert.ok(first);
  assert.equal(first.updated, false);
  assert.equal(first.presets.length, 1);
  assert.equal(first.saved.name, 'Story Pad +75%');

  // Mutating caller object must not mutate stored preset
  custom.margins.bottom = 999;
  assert.equal(first.presets[0].settings.margins.bottom, 150);

  // Updating with same name (different case) replaces existing preset cleanly
  const second = upsertUserPreset(
    first.presets,
    'story pad +75%',
    { ...DEFAULT_SETTINGS, mode: 'ratio', ratioWidth: 4, ratioHeight: 5 },
    2000
  );
  assert.ok(second);
  assert.equal(second.updated, true);
  assert.equal(second.presets.length, 1);
  assert.equal(second.presets[0].id, first.saved.id);
  assert.equal(second.presets[0].settings.mode, 'ratio');

  // Blank name rejected
  assert.equal(upsertUserPreset(second.presets, '   ', DEFAULT_SETTINGS), null);
});

test('parseUserPresets and sanitizeSettings handle malformed or legacy JSON safely', () => {
  assert.deepEqual(parseUserPresets(null), []);
  assert.deepEqual(parseUserPresets('not json'), []);
  assert.deepEqual(parseUserPresets('{}'), []);

  const parsed = parseUserPresets(
    JSON.stringify([
      { id: 'bad-no-name', name: '   ', settings: {} },
      { id: 'p-1', name: 'Feed Square', settings: { mode: 'ratio', ratioWidth: 1, ratioHeight: 1 } },
    ])
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Feed Square');
  assert.equal(parsed[0].settings.mode, 'ratio');
  assert.equal(parsed[0].settings.outputResizeEnabled, false);
  assert.equal(parsed[0].settings.contentScaleX, 100);

  const fallback = sanitizeSettings({ mode: 'unknown', ratioWidth: -5, contentScaleX: 0 });
  assert.equal(fallback.mode, 'fixed');
  assert.equal(fallback.ratioWidth, DEFAULT_SETTINGS.ratioWidth);
  assert.equal(fallback.contentScaleX, DEFAULT_SETTINGS.contentScaleX);
});

test('deleteUserPreset, settingsEqualForPreset, and formatPresetSummary behave accurately', () => {
  const res = upsertUserPreset([], 'Square Export', {
    ...DEFAULT_SETTINGS,
    mode: 'ratio',
    ratioWidth: 1,
    ratioHeight: 1,
    outputResizeEnabled: true,
    outputResizeUnit: 'percent',
    outputResizePercent: 75,
    outputFormat: 'webp',
  });
  assert.ok(res);

  const preset = res.saved;
  assert.equal(settingsEqualForPreset(preset.settings, { ...preset.settings }), true);
  assert.equal(
    settingsEqualForPreset(preset.settings, { ...preset.settings, outputResizePercent: 50 }),
    false
  );
  assert.equal(formatPresetSummary(preset.settings), '1:1 · → 75% · WEBP');

  const relSummary = formatPresetSummary({
    ...DEFAULT_SETTINGS,
    mode: 'relative',
    margins: { top: 0, right: 0, bottom: 150, left: 0, linked: false },
    outputResizeEnabled: true,
    outputResizeUnit: 'pixels',
    outputResizeWidth: 450,
    outputResizeHeight: 750,
  });
  assert.equal(relSummary, 'Margin 0/0/150/0 · → 450×750');

  assert.equal(deleteUserPreset(res.presets, preset.id).length, 0);
});
