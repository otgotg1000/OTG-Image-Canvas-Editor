/**
 * Builds a complete, self-contained single-file HTML5 offline OTG Image Canvas Editor app.
 * Contains zero external URLs, CDN links, or server dependencies so users can
 * save and double-click it directly from file:// anywhere without internet.
 */
export function buildStandaloneHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>OTG Image Canvas Editor — Offline Single-File Batch Canvas Resizer</title>
<style>
  :root {
    --bg: #F8FAFC; --surface: #FFFFFF; --subtle: #F1F5F9;
    --line: #E2E8F0; --line-strong: #CBD5E1;
    --ink: #0F172A; --secondary: #475569; --muted: #64748B;
    --accent: #2563EB; --accent-hover: #1D4ED8; --accent-soft: #EFF6FF;
    --ok: #16A34A; --warn: #D97706; --err: #DC2626;
    --chk-a: #E2E8F0; --chk-b: #F8FAFC;
    --sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .dark {
    --bg: #0B0F17; --surface: #111827; --subtle: #182234;
    --line: #1F2937; --line-strong: #334155;
    --ink: #F8FAFC; --secondary: #CBD5E1; --muted: #94A3B8;
    --accent: #3B82F6; --accent-hover: #2563EB; --accent-soft: #172554;
    --ok: #22C55E; --warn: #F59E0B; --err: #EF4444;
    --chk-a: #1E293B; --chk-b: #0F172A;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: var(--bg); color: var(--ink); font-family: var(--sans); font-size: 14px; line-height: 1.5; }
  button, input, select { font-family: inherit; color: inherit; }
  .header { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 56px; padding: 0 20px; background: var(--surface); border-bottom: 1px solid var(--line); position: sticky; top: 0; z-index: 20; }
  .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.02em; white-space: nowrap; }
  .hdr-actions { display: flex; align-items: center; gap: 8px; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 7px 13px; border-radius: 8px; font-size: 13px; font-weight: 500; border: 1px solid var(--line); background: var(--surface); color: var(--ink); cursor: pointer; white-space: nowrap; transition: background 140ms ease, border-color 140ms ease; }
  .btn:hover:not(:disabled) { background: var(--subtle); border-color: var(--line-strong); }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #FFFFFF; }
  .btn-primary:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); }
  .btn-danger { color: var(--err); }
  .seg { display: inline-flex; background: var(--subtle); padding: 3px; border-radius: 8px; gap: 2px; border: 1px solid var(--line); }
  .seg button { border: 0; background: transparent; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 500; color: var(--secondary); cursor: pointer; white-space: nowrap; }
  .seg button.active { background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
  .layout { display: grid; grid-template-columns: 332px minmax(0, 1fr); min-height: calc(100vh - 56px); }
  .sidebar { background: var(--surface); border-right: 1px solid var(--line); padding: 18px; display: flex; flex-direction: column; gap: 18px; }
  .section { display: flex; flex-direction: column; gap: 10px; padding-bottom: 16px; border-bottom: 1px solid var(--line); }
  .section:last-child { border-bottom: 0; padding-bottom: 0; }
  .section-title { font-size: 13px; font-weight: 600; color: var(--ink); margin: 0; }
  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field label { font-size: 12px; color: var(--muted); }
  .input, .select { width: 100%; padding: 7px 9px; border-radius: 7px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font-size: 13px; }
  .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .presets { display: flex; flex-wrap: wrap; gap: 6px; }
  .presets button { padding: 4px 8px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg); font-size: 11px; font-family: var(--mono); cursor: pointer; color: var(--secondary); }
  .presets button:hover { border-color: var(--accent); color: var(--ink); }
  .anchor-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; width: 126px; }
  .anchor-btn { height: 32px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg); cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .anchor-btn .dot { width: 7px; height: 7px; border-radius: 999px; background: var(--muted); }
  .anchor-btn.active { border-color: var(--accent); background: var(--accent-soft); }
  .anchor-btn.active .dot { background: var(--accent); width: 9px; height: 9px; }
  .stage { padding: 20px; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
  .dropzone { border: 1.5px dashed var(--line-strong); border-radius: 12px; background: var(--surface); padding: 48px 24px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
  .dropzone.drag { border-color: var(--accent); background: var(--accent-soft); }
  .panel { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
  .panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--line); }
  .preview-box { min-height: 360px; max-height: 500px; overflow: auto; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .checker { background-image: linear-gradient(45deg, var(--chk-a) 25%, transparent 25%), linear-gradient(-45deg, var(--chk-a) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--chk-a) 75%), linear-gradient(-45deg, transparent 75%, var(--chk-a) 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0; background-color: var(--chk-b); }
  .bg-light { background: #F1F5F9; }
  .bg-dark { background: #0F172A; }
  .preview-canvas { max-width: 100%; max-height: 440px; display: block; box-shadow: 0 10px 28px rgba(15,23,42,0.18); }
  .preview-canvas.zoom-100 { max-width: none; max-height: none; }
  .meta-line { font-size: 12px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 14px; border-top: 1px solid var(--line); font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .progress-wrap { padding: 12px 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; display: flex; flex-direction: column; gap: 8px; }
  .progress-bar { height: 8px; width: 100%; border-radius: 999px; background: var(--subtle); overflow: hidden; }
  .progress-fill { height: 100%; background: var(--accent); transition: width 120ms linear; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); }
  th { font-size: 12px; font-weight: 500; color: var(--muted); }
  tr:last-child td { border-bottom: 0; }
  tr.selected { background: var(--accent-soft); }
  tr:hover:not(.selected) { background: var(--subtle); }
  .thumb { width: 34px; height: 34px; border-radius: 6px; object-fit: contain; border: 1px solid var(--line); }
  .file-cell { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .file-name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
  .err-box { padding: 8px 10px; border-radius: 7px; border: 1px solid var(--err); color: var(--err); font-size: 12px; }
  .toast { position: fixed; bottom: 18px; right: 18px; background: var(--ink); color: var(--bg); padding: 10px 14px; border-radius: 8px; font-size: 13px; z-index: 40; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
  .overlay { position: fixed; inset: 0; background: rgba(37,99,235,0.14); border: 3px dashed var(--accent); z-index: 50; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 600; color: var(--accent); backdrop-filter: blur(2px); }
  .hidden { display: none !important; }
  .table-wrap { overflow-x: auto; }
  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; }
    .sidebar { border-right: 0; border-bottom: 1px solid var(--line); }
  }
</style>
</head>
<body>
<header class="header">
  <div class="brand">OTG Image Canvas Editor</div>
  <div class="hdr-actions">
    <div class="seg" role="group" aria-label="Language">
      <button type="button" id="langEn" class="active">EN</button>
      <button type="button" id="langId">ID</button>
    </div>
    <button type="button" class="btn" id="themeBtn">Theme</button>
  </div>
</header>

<div class="layout">
  <aside class="sidebar">
    <div class="section" id="userPresetsWrap">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <h2 class="section-title" id="tUserPresets">My Presets</h2>
        <button type="button" class="btn" id="openPresetBtn" style="padding:3px 8px;font-size:11px">+ Save</button>
      </div>
      <form id="presetForm" class="hidden" style="display:flex;gap:6px;margin-top:4px">
        <input id="presetNameInput" class="input" type="text" maxlength="60" placeholder="Preset name..." style="flex:1;min-width:0;padding:5px 8px;font-size:12px" />
        <button type="submit" class="btn btn-primary" id="savePresetSubmit" style="padding:5px 10px;font-size:12px">Save</button>
      </form>
      <div id="userPresetsList" style="display:flex;flex-direction:column;gap:4px;max-height:150px;overflow-y:auto"></div>
      <div id="noPresetsHint" style="font-size:11px;color:var(--muted)">Save your current settings for one-click reuse.</div>
    </div>

    <div class="section">
      <h2 class="section-title" id="tCanvasSize">Canvas Size</h2>
      <div class="seg" style="width:100%">
        <button type="button" id="modeFixed" class="active" style="flex:1;padding:5px 6px">Fixed</button>
        <button type="button" id="modeRel" style="flex:1;padding:5px 6px">Relative</button>
        <button type="button" id="modeRatio" style="flex:1;padding:5px 6px">Ratio</button>
        <button type="button" id="modeResize" style="flex:1;padding:5px 6px">Resize</button>
      </div>

      <div id="resizePane" class="hidden" style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
        <div class="seg" style="width:100%">
          <button type="button" id="rsUnitPct" class="active" style="flex:1">Percent (%)</button>
          <button type="button" id="rsUnitPx" style="flex:1">Pixels (px)</button>
        </div>
        <div id="rsPctRow" style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;align-items:center;gap:8px">
            <input id="rsPctRange" type="range" min="10" max="300" step="1" value="100" style="flex:1" />
            <input id="rsPctInput" class="input mono" type="number" min="1" max="1000" step="1" value="100" style="width:78px" />
            <span class="mono" style="font-size:12px;color:var(--muted)">%</span>
          </div>
          <div class="presets" id="rsPctPresets">
            <button type="button" data-rp="25">25%</button>
            <button type="button" data-rp="50">50%</button>
            <button type="button" data-rp="75">75%</button>
            <button type="button" data-rp="100">100%</button>
            <button type="button" data-rp="150">150%</button>
            <button type="button" data-rp="200">200%</button>
          </div>
        </div>
        <div id="rsPxRow" class="hidden" style="display:flex;flex-direction:column;gap:8px">
          <div class="field-row">
            <div class="field"><label for="rsW" id="tRsW">Width (px)</label><input id="rsW" class="input mono" type="number" min="1" max="16384" value="1080" /></div>
            <div class="field"><label for="rsH" id="tRsH">Height (px)</label><input id="rsH" class="input mono" type="number" min="1" max="16384" value="1080" /></div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--secondary);cursor:pointer">
            <input type="checkbox" id="rsLock" checked />
            <span id="tRsLock">Lock ratio</span>
          </label>
        </div>
        <div style="font-size:11px;color:var(--muted)" id="tRsHint">Scales canvas and image together with no cropping.</div>
      </div>

      <div id="fixedPane" style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
        <div class="field-row">
          <div class="field">
            <label for="targetW" id="tWidth">Width (px)</label>
            <input id="targetW" class="input mono" type="number" min="1" max="16384" value="1080" />
          </div>
          <div class="field">
            <label for="targetH" id="tHeight">Height (px)</label>
            <input id="targetH" class="input mono" type="number" min="1" max="16384" value="1080" />
          </div>
        </div>
        <div class="presets">
          <button type="button" data-w="512" data-h="512">512×512</button>
          <button type="button" data-w="1024" data-h="1024">1024×1024</button>
          <button type="button" data-w="1080" data-h="1080">1080×1080</button>
          <button type="button" data-w="1080" data-h="1350">1080×1350</button>
          <button type="button" data-w="1920" data-h="1080">1920×1080</button>
        </div>
        <div class="field">
          <label id="tAnchor">Anchor position</label>
          <div class="anchor-grid" id="anchorGrid"></div>
        </div>
      </div>

      <div id="ratioPane" class="hidden" style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
        <div class="field-row">
          <div class="field"><label for="ratioW" id="tRatioW">Ratio W</label><input id="ratioW" class="input mono" type="number" min="0.1" step="any" value="1" /></div>
          <div class="field"><label for="ratioH" id="tRatioH">Ratio H</label><input id="ratioH" class="input mono" type="number" min="0.1" step="any" value="1" /></div>
        </div>
        <div class="presets" id="ratioPresets">
          <button type="button" data-rw="1" data-rh="1" title="Square · Post / Avatar">1:1</button>
          <button type="button" data-rw="4" data-rh="5" title="Portrait · Social Feed">4:5</button>
          <button type="button" data-rw="5" data-rh="4" title="Landscape · Classic Print">5:4</button>
          <button type="button" data-rw="4" data-rh="3" title="Standard · Photo / Display">4:3</button>
          <button type="button" data-rw="3" data-rh="4" title="Portrait · Standard">3:4</button>
          <button type="button" data-rw="3" data-rh="2" title="Classic 35mm · Camera">3:2</button>
          <button type="button" data-rw="2" data-rh="3" title="Portrait 35mm · Poster">2:3</button>
          <button type="button" data-rw="5" data-rh="7" title="Print · 5×7 Frame">5:7</button>
          <button type="button" data-rw="16" data-rh="9" title="Widescreen · Video / YouTube">16:9</button>
          <button type="button" data-rw="9" data-rh="16" title="Vertical · Stories / Reels">9:16</button>
          <button type="button" data-rw="16" data-rh="10" title="Display · Laptop">16:10</button>
          <button type="button" data-rw="1.91" data-rh="1" title="Social Link · Open Graph">1.91:1</button>
          <button type="button" data-rw="21" data-rh="9" title="Ultrawide · Cinema">21:9</button>
          <button type="button" data-rw="3" data-rh="1" title="Banner · Header / Cover">3:1</button>
        </div>
        <div class="seg" style="width:100%">
          <button type="button" id="fitExpand" class="active" style="flex:1">Expand (Pad)</button>
          <button type="button" id="fitCrop" style="flex:1">Reduce (Crop)</button>
        </div>
        <div class="field">
          <label for="ratioAdj" id="tRatioAdj">Adjust canvas (px)</label>
          <input id="ratioAdj" class="input mono" type="number" step="1" value="0" />
        </div>
        <div class="field">
          <label id="tRatioAnchor">Anchor position</label>
          <div class="anchor-grid" id="ratioAnchorGrid"></div>
        </div>
      </div>

      <div id="relPane" class="hidden" style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
        <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--secondary);cursor:pointer">
          <input type="checkbox" id="linkSides" checked />
          <span id="tLinkSides">Link all sides</span>
        </label>
        <div class="field-row">
          <div class="field"><label for="mTop" id="tTop">Top (px)</label><input id="mTop" class="input mono" type="number" value="40" /></div>
          <div class="field"><label for="mRight" id="tRight">Right (px)</label><input id="mRight" class="input mono" type="number" value="40" /></div>
          <div class="field"><label for="mBottom" id="tBottom">Bottom (px)</label><input id="mBottom" class="input mono" type="number" value="40" /></div>
          <div class="field"><label for="mLeft" id="tLeft">Left (px)</label><input id="mLeft" class="input mono" type="number" value="40" /></div>
        </div>
        <div style="font-size:12px;color:var(--muted)" id="tMarginHint">Positive expands; negative crops inward.</div>
      </div>

      <div id="outputResizeWrap" style="display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line);padding-top:10px;margin-top:6px">
        <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:500;color:var(--ink);cursor:pointer">
          <span id="tOutRsHeading">Resize final output</span>
          <input type="checkbox" id="outRsEnabled" />
        </label>
        <div id="outRsBody" class="hidden" style="display:flex;flex-direction:column;gap:8px">
          <div class="seg" style="width:100%">
            <button type="button" id="outRsUnitPct" class="active" style="flex:1">Percent (%)</button>
            <button type="button" id="outRsUnitPx" style="flex:1">Pixels (px)</button>
          </div>
          <div id="outRsPctRow" style="display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;align-items:center;gap:8px">
              <input id="outRsPctRange" type="range" min="10" max="300" step="1" value="100" style="flex:1" />
              <input id="outRsPctInput" class="input mono" type="number" min="1" max="1000" step="1" value="100" style="width:74px" />
              <span class="mono" style="font-size:12px;color:var(--muted)">%</span>
            </div>
            <div class="presets" id="outRsPctPresets">
              <button type="button" data-orp="25">25%</button>
              <button type="button" data-orp="50">50%</button>
              <button type="button" data-orp="75">75%</button>
              <button type="button" data-orp="100">100%</button>
              <button type="button" data-orp="150">150%</button>
              <button type="button" data-orp="200">200%</button>
            </div>
          </div>
          <div id="outRsPxRow" class="hidden" style="display:flex;flex-direction:column;gap:8px">
            <div class="field-row">
              <div class="field"><label for="outRsW" id="tOutRsW">Width (px)</label><input id="outRsW" class="input mono" type="number" min="1" max="16384" value="1080" /></div>
              <div class="field"><label for="outRsH" id="tOutRsH">Height (px)</label><input id="outRsH" class="input mono" type="number" min="1" max="16384" value="1080" /></div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--secondary);cursor:pointer">
              <input type="checkbox" id="outRsLock" checked />
              <span id="tOutRsLock">Lock ratio</span>
            </label>
          </div>
          <div id="outRsReadout" class="mono hidden" style="font-size:11px;color:var(--secondary);border:1px solid var(--line);border-radius:6px;padding:4px 8px;background:var(--subtle);display:flex;justify-content:space-between"></div>
          <div style="font-size:11px;color:var(--muted)" id="tOutRsHint">Scales the full canvas after framing so added space or ratio is kept.</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <h2 class="section-title" id="tContentScale">Content Scale</h2>
        <button type="button" class="btn" id="scaleLockBtn" aria-pressed="true" style="padding:3px 8px;font-size:11px;border-color:var(--accent);background:var(--accent-soft);color:var(--accent)">Lock</button>
      </div>
      <div id="scaleLockedRow" style="display:flex;align-items:center;gap:8px">
        <input id="scaleRange" type="range" min="10" max="300" step="1" value="100" style="flex:1" />
        <input id="scalePct" class="input mono" type="number" min="1" max="1000" step="1" value="100" style="width:78px" />
        <span class="mono" style="font-size:12px;color:var(--muted)">%</span>
      </div>
      <div id="scaleUnlockedRow" class="field-row hidden">
        <div class="field"><label for="scaleWPct" id="tScaleW">Width (%)</label><input id="scaleWPct" class="input mono" type="number" min="1" max="1000" step="1" value="100" /></div>
        <div class="field"><label for="scaleHPct" id="tScaleH">Height (%)</label><input id="scaleHPct" class="input mono" type="number" min="1" max="1000" step="1" value="100" /></div>
      </div>
      <div class="presets" id="scalePresets" style="align-items:center">
        <button type="button" data-sc="50">50%</button>
        <button type="button" data-sc="75">75%</button>
        <button type="button" data-sc="100">100%</button>
        <button type="button" data-sc="125">125%</button>
        <button type="button" data-sc="150">150%</button>
        <button type="button" data-sc="200">200%</button>
        <button type="button" id="fitContentBtn" style="margin-left:auto;color:var(--ink)" disabled>Fit Border</button>
      </div>
      <div style="border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span style="font-size:12px;font-weight:500" id="tOffsetHeading">Position Offset</span>
          <button type="button" class="btn hidden" id="offsetResetBtn" style="padding:2px 8px;font-size:11px">Center</button>
        </div>
        <div class="field-row">
          <div class="field"><label for="offsetX" id="tOffsetX">X (px)</label><input id="offsetX" class="input mono" type="number" step="1" value="0" /></div>
          <div class="field"><label for="offsetY" id="tOffsetY">Y (px)</label><input id="offsetY" class="input mono" type="number" step="1" value="0" /></div>
        </div>
        <div style="font-size:11px;color:var(--muted)" id="tOffsetHint">Drag preview or enter X/Y px.</div>
      </div>
    </div>

    <div class="section">
      <h2 class="section-title" id="tOutput">Output &amp; Transparency</h2>
      <div class="seg" style="width:100%">
        <button type="button" id="bgTrans" class="active" style="flex:1">Transparent</button>
        <button type="button" id="bgSolid" style="flex:1">Solid color</button>
      </div>
      <div id="colorRow" class="hidden" style="display:flex;gap:8px;align-items:center">
        <input id="bgColor" type="color" value="#FFFFFF" style="width:40px;height:34px;border:1px solid var(--line);border-radius:6px;padding:2px;background:var(--bg);cursor:pointer" />
        <input id="bgHex" class="input mono" type="text" value="#FFFFFF" />
      </div>
      <div class="field">
        <label for="formatSel" id="tFormat">Output format</label>
        <select id="formatSel" class="select">
          <option value="original" id="tFmtOrig">Keep original</option>
          <option value="png">PNG</option>
          <option value="webp">WEBP</option>
          <option value="jpeg">JPG</option>
        </select>
      </div>
      <div class="field hidden" id="qualityRow">
        <label for="qualityRange"><span id="tQuality">Quality (WEBP / JPG)</span>: <span id="qualityVal" class="mono">92%</span></label>
        <input id="qualityRange" type="range" min="10" max="100" value="92" />
      </div>
      <div id="jpgHint" class="hidden" style="font-size:11px;color:var(--muted);line-height:1.4">JPG does not support transparency. Transparent areas are filled with white (#FFFFFF).</div>
      <div class="field">
        <label for="suffixInput" id="tSuffix">Filename suffix</label>
        <input id="suffixInput" class="input mono" type="text" value="_canvas" />
      </div>
    </div>

    <div class="section">
      <h2 class="section-title" id="tBatchDl">Batch download</h2>
      <div class="seg" style="width:100%">
        <button type="button" data-dl="zip" class="active" style="flex:1" id="tDlZip">Auto ZIP</button>
        <button type="button" data-dl="individual" style="flex:1" id="tDlInd">Each</button>
        <button type="button" data-dl="manual" style="flex:1" id="tDlMan">Manual</button>
      </div>
      <div id="errorBox" class="err-box hidden"></div>
      <button type="button" class="btn btn-primary" id="processBtn" disabled>Process &amp; Download</button>
      <div id="postActions" style="display:flex;gap:8px" class="hidden">
        <button type="button" class="btn" id="dlZipBtn" style="flex:1">Download ZIP</button>
        <button type="button" class="btn" id="dlEachBtn" style="flex:1">Download Each</button>
      </div>
    </div>
  </aside>

  <main class="stage">
    <input type="file" id="fileInput" accept=".png,.webp,.jpg,.jpeg,image/png,image/webp,image/jpeg" multiple class="hidden" />
    <section id="emptyZone" class="dropzone">
      <div style="font-size:17px;font-weight:600" id="tDropTitle">Drop PNG, WEBP, or JPG images here</div>
      <div style="color:var(--muted);max-width:440px" id="tDropSub">100% offline processing in your browser with full alpha transparency preserved.</div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:8px">
        <button type="button" class="btn btn-primary" id="browseBtn">Select Images</button>
        <button type="button" class="btn" id="sampleBtn">Load Sample Assets</button>
      </div>
    </section>

    <section id="workspace" class="hidden" style="display:flex;flex-direction:column;gap:16px">
      <div class="panel">
        <div class="panel-head">
          <strong id="tPreview">Live Preview</strong>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <div class="seg">
              <button type="button" data-view="after" class="active" id="tViewAfter">Result</button>
              <button type="button" data-view="before" id="tViewBefore">Original</button>
            </div>
            <div class="seg">
              <button type="button" data-bg="checker" class="active" id="tBgChk">Checker</button>
              <button type="button" data-bg="light" id="tBgL">Light</button>
              <button type="button" data-bg="dark" id="tBgD">Dark</button>
            </div>
            <div class="seg">
              <button type="button" data-zoom="fit" class="active" id="tZoomFit">Fit</button>
              <button type="button" data-zoom="100">100%</button>
            </div>
          </div>
        </div>
        <div class="preview-box checker" id="previewBox">
          <canvas id="previewCanvas" class="preview-canvas"></canvas>
        </div>
        <div class="meta-line" id="previewMeta"></div>
      </div>

      <div id="progressWrap" class="progress-wrap hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <span id="progressText" style="font-weight:500"></span>
          <div style="display:flex;align-items:center;gap:10px">
            <span id="progressCount" class="mono" style="font-size:12px;color:var(--muted)"></span>
            <button type="button" class="btn" id="cancelBtn" style="padding:4px 10px;font-size:12px">Cancel</button>
          </div>
        </div>
        <div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:0%"></div></div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <strong id="tQueue">Batch Queue</strong>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn" id="addMoreBtn">Add Images</button>
            <button type="button" class="btn btn-danger" id="clearBtn">Clear All</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th id="tColFile">File</th>
                <th id="tColDim">Dimensions</th>
                <th id="tColSize">Size</th>
                <th id="tColStatus">Status</th>
                <th id="tColAct" style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody id="queueBody"></tbody>
          </table>
        </div>
      </div>
    </section>
  </main>
</div>

<div id="dragOverlay" class="overlay hidden">Release to add PNG/WEBP/JPG images</div>
<div id="toast" class="toast hidden"></div>

<script>
(function () {
  var I18N = {
    en: {
      canvasSize: "Canvas Size", fixed: "Fixed", rel: "Relative", ratio: "Ratio", resize: "Resize",
      userPresets: "My Presets", openPreset: "+ Save", savePreset: "Save", presetPh: "Preset name...",
      noPresets: "Save your current settings for one-click reuse.", presetSaved: "Preset saved.", presetUpdated: "Preset updated.", presetApplied: "Preset applied.", presetDeleted: "Preset deleted.",
      rsPct: "Percent (%)", rsPx: "Pixels (px)", rsLock: "Lock ratio", rsHint: "Scales canvas and image together with no cropping.",
      outRsHeading: "Resize final output", outRsHint: "Scales the full canvas after framing so added space or ratio is kept.",
      ratioW: "Ratio W", ratioH: "Ratio H", expand: "Expand (Pad)", crop: "Reduce (Crop)", ratioAdj: "Adjust canvas (px)",
      width: "Width (px)", height: "Height (px)", anchor: "Anchor position",
      link: "Link all sides", top: "Top (px)", right: "Right (px)", bottom: "Bottom (px)", left: "Left (px)",
      marginHint: "Positive expands; negative crops inward.",
      contentScale: "Content Scale", scaleLock: "Lock", scaleUnlock: "Unlocked", scaleW: "Width (%)", scaleH: "Height (%)", fitBorder: "Fit Border", errScale: "Content scale must be between 1% and 1000%.",
      offsetHeading: "Position Offset", offsetReset: "Center", offsetHint: "Drag preview or enter X/Y px.",
      output: "Output & Transparency", trans: "Transparent", solid: "Solid color",
      format: "Output format", fmtOrig: "Keep original", quality: "Quality (WEBP / JPG)", suffix: "Filename suffix",
      jpgHint: "JPG does not support transparency. Transparent areas are filled with white (#FFFFFF).",
      batchDl: "Batch download", dlZip: "Auto ZIP", dlInd: "Each", dlMan: "Manual",
      processDl: "Process & Download", processOnly: "Process Batch", cancel: "Cancel",
      zipBtn: "Download ZIP", eachBtn: "Download Each",
      dropTitle: "Drop PNG, WEBP, or JPG images here", dropSub: "100% offline processing in your browser with full alpha transparency preserved.",
      browse: "Select Images", sample: "Load Sample Assets", preview: "Live Preview",
      after: "Result", before: "Original", checker: "Checker", light: "Light", dark: "Dark", fit: "Fit",
      queue: "Batch Queue", addMore: "Add Images", clear: "Clear All",
      file: "File", dim: "Dimensions", size: "Size", status: "Status", act: "Actions",
      ready: "Ready", processing: "Processing", done: "Done", error: "Error",
      errInvalid: "Target width and height must be at least 1 px.",
      errCrop: "Negative margins crop past the image boundary (min 1×1 px).",
      errMax: "Canvas exceeds 16,384 px limit per side.",
      skipToast: "Skipped unsupported file(s). Only PNG, WEBP, and JPG allowed.",
      doneToast: "Batch complete.",
      theme: { system: "System", light: "Light", dark: "Dark" }
    },
    id: {
      canvasSize: "Ukuran Canvas", fixed: "Tetap", rel: "Margin", ratio: "Rasio", resize: "Resize",
      userPresets: "Preset Saya", openPreset: "+ Simpan", savePreset: "Simpan", presetPh: "Nama preset...",
      noPresets: "Simpan settingan saat ini untuk dipakai ulang sekali klik.", presetSaved: "Preset disimpan.", presetUpdated: "Preset diperbarui.", presetApplied: "Preset diterapkan.", presetDeleted: "Preset dihapus.",
      rsPct: "Persen (%)", rsPx: "Piksel (px)", rsLock: "Kunci rasio", rsHint: "Mengubah ukuran canvas dan gambar bersamaan tanpa terpotong.",
      outRsHeading: "Resize hasil akhir", outRsHint: "Mengubah ukuran canvas setelah penambahan margin/rasio tanpa membuangnya.",
      ratioW: "Rasio L", ratioH: "Rasio T", expand: "Perbesar (Pad)", crop: "Perkecil (Crop)", ratioAdj: "Ubah ukuran (px)",
      width: "Lebar (px)", height: "Tinggi (px)", anchor: "Posisi anchor",
      link: "Hubungkan semua sisi", top: "Atas (px)", right: "Kanan (px)", bottom: "Bawah (px)", left: "Kiri (px)",
      marginHint: "Positif memperluas; negatif memotong ke dalam.",
      contentScale: "Ukuran Isi (Skala)", scaleLock: "Kunci", scaleUnlock: "Bebas", scaleW: "Lebar (%)", scaleH: "Tinggi (%)", fitBorder: "Pas ke Tepi", errScale: "Skala isi harus antara 1% hingga 1000%.",
      offsetHeading: "Geser Posisi Isi", offsetReset: "Tengah", offsetHint: "Tarik preview atau isi X/Y px.",
      output: "Output & Transparansi", trans: "Transparan", solid: "Warna solid",
      format: "Format output", fmtOrig: "Ikuti asli", quality: "Kualitas (WEBP / JPG)", suffix: "Akhiran nama file",
      jpgHint: "JPG tidak mendukung transparansi. Area transparan akan diisi putih (#FFFFFF).",
      batchDl: "Unduhan batch", dlZip: "ZIP Otomatis", dlInd: "Satuan", dlMan: "Manual",
      processDl: "Proses & Unduh", processOnly: "Proses Batch", cancel: "Batal",
      zipBtn: "Unduh ZIP", eachBtn: "Unduh Semua",
      dropTitle: "Tarik & lepas gambar PNG, WEBP, atau JPG di sini", dropSub: "Diproses 100% offline di browser Anda dengan transparansi penuh terjaga.",
      browse: "Pilih Gambar", sample: "Muat Contoh Gambar", preview: "Preview Langsung",
      after: "Hasil", before: "Asli", checker: "Kotak", light: "Terang", dark: "Gelap", fit: "Pas",
      queue: "Antrean Batch", addMore: "Tambah Gambar", clear: "Hapus Semua",
      file: "File", dim: "Dimensi", size: "Ukuran", status: "Status", act: "Aksi",
      ready: "Siap", processing: "Memproses", done: "Selesai", error: "Error",
      errInvalid: "Lebar dan tinggi target minimal 1 px.",
      errCrop: "Margin negatif memotong habis seluruh gambar (min 1×1 px).",
      errMax: "Canvas melebihi batas 16.384 px per sisi.",
      skipToast: "File tidak didukung dilewati. Hanya PNG, WEBP, dan JPG.",
      doneToast: "Batch selesai.",
      theme: { system: "Sistem", light: "Terang", dark: "Gelap" }
    }
  };

  var ANCHORS = [
    ["tl",0,0],["tc",0.5,0],["tr",1,0],
    ["ml",0,0.5],["mc",0.5,0.5],["mr",1,0.5],
    ["bl",0,1],["bc",0.5,1],["br",1,1]
  ];

  var state = {
    lang: localStorage.getItem("cf_lang") === "id" ? "id" : "en",
    theme: localStorage.getItem("cf_theme") || "system",
    mode: "fixed", targetW: 1080, targetH: 1080, anchor: "mc",
    top: 40, right: 40, bottom: 40, left: 40, linked: true,
    ratioW: 1, ratioH: 1, ratioFit: "expand", ratioAdj: 0,
    rsUnit: "percent", rsPct: 100, rsW: 1080, rsH: 1080, rsLock: true,
    outRsOn: false, outRsUnit: "percent", outRsPct: 100, outRsW: 1080, outRsH: 1080, outRsLock: true,
    scaleX: 100, scaleY: 100, scaleLocked: true, offsetX: 0, offsetY: 0,
    bgType: "transparent", bgColor: "#FFFFFF",
    format: "original", quality: 0.92, suffix: "_canvas", dlMode: "zip",
    view: "after", backdrop: "checker", zoom: "fit",
    items: [], selectedId: null, isProcessing: false, cancelFlag: false, seq: 0
  };

  var crcTable = new Uint32Array(256);
  for (var i = 0; i < 256; i++) {
    var c = i;
    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[i] = c >>> 0;
  }
  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function buildZip(entries) {
    var enc = new TextEncoder(), used = {}, local = [], central = [], offset = 0;
    var now = new Date();
    var dosT = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    var dosD = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    for (var i = 0; i < entries.length; i++) {
      var name = entries[i].name;
      if (used[name]) {
        var d = name.lastIndexOf("."), b = d > 0 ? name.slice(0, d) : name, e = d > 0 ? name.slice(d) : "", n = 2;
        while (used[b + "-" + n + e]) n++;
        name = b + "-" + n + e;
      }
      used[name] = true;
      var nb = enc.encode(name), data = entries[i].data, crc = crc32(data);
      var lh = new Uint8Array(30 + nb.length), lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint16(10, dosT, true); lv.setUint16(12, dosD, true); lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, nb.length, true);
      lh.set(nb, 30); local.push(lh, data);
      var ch = new Uint8Array(46 + nb.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true);
      cv.setUint16(12, dosT, true); cv.setUint16(14, dosD, true); cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, nb.length, true);
      cv.setUint32(42, offset, true); ch.set(nb, 46); central.push(ch);
      offset += lh.length + data.length;
    }
    var cdSize = central.reduce(function(a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
    var out = new Uint8Array(offset + cdSize + 22), pos = 0;
    local.forEach(function(p) { out.set(p, pos); pos += p.length; });
    central.forEach(function(p) { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return new Blob([out], { type: "application/zip" });
  }

  function $(id) { return document.getElementById(id); }
  function fmtBytes(b) {
    if (!b) return "0 B";
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }
  function showToast(msg) {
    var t = $("toast"); t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function() { t.classList.add("hidden"); }, 3000);
  }
  function applyTheme() {
    var isDark = state.theme === "dark" || (state.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
    $("themeBtn").textContent = I18N[state.lang].theme[state.theme];
  }
  function applyLang() {
    var t = I18N[state.lang];
    document.documentElement.lang = state.lang;
    $("langEn").classList.toggle("active", state.lang === "en");
    $("langId").classList.toggle("active", state.lang === "id");
    $("tUserPresets").textContent = t.userPresets;
    $("openPresetBtn").textContent = t.openPreset;
    $("savePresetSubmit").textContent = t.savePreset;
    $("presetNameInput").placeholder = t.presetPh;
    $("noPresetsHint").textContent = t.noPresets;
    $("tCanvasSize").textContent = t.canvasSize;
    $("modeFixed").textContent = t.fixed;
    $("modeRel").textContent = t.rel;
    $("modeRatio").textContent = t.ratio;
    $("modeResize").textContent = t.resize;
    $("rsUnitPct").textContent = t.rsPct; $("rsUnitPx").textContent = t.rsPx;
    $("tRsW").textContent = t.width; $("tRsH").textContent = t.height;
    $("tRsLock").textContent = t.rsLock; $("tRsHint").textContent = t.rsHint;
    $("tOutRsHeading").textContent = t.outRsHeading; $("tOutRsHint").textContent = t.outRsHint;
    $("outRsUnitPct").textContent = t.rsPct; $("outRsUnitPx").textContent = t.rsPx;
    $("tOutRsW").textContent = t.width; $("tOutRsH").textContent = t.height; $("tOutRsLock").textContent = t.rsLock;
    $("tRatioW").textContent = t.ratioW; $("tRatioH").textContent = t.ratioH;
    $("fitExpand").textContent = t.expand; $("fitCrop").textContent = t.crop;
    $("tRatioAdj").textContent = t.ratioAdj; $("tRatioAnchor").textContent = t.anchor;
    $("tWidth").textContent = t.width;
    $("tHeight").textContent = t.height;
    $("tAnchor").textContent = t.anchor;
    $("tLinkSides").textContent = t.link;
    $("tTop").textContent = t.top; $("tRight").textContent = t.right;
    $("tBottom").textContent = t.bottom; $("tLeft").textContent = t.left;
    $("tMarginHint").textContent = t.marginHint;
    $("tContentScale").textContent = t.contentScale;
    $("tScaleW").textContent = t.scaleW; $("tScaleH").textContent = t.scaleH;
    $("fitContentBtn").textContent = t.fitBorder;
    $("tOffsetHeading").textContent = t.offsetHeading;
    $("offsetResetBtn").textContent = t.offsetReset;
    $("tOffsetHint").textContent = t.offsetHint;
    syncScaleUI();
    $("tOutput").textContent = t.output;
    $("bgTrans").textContent = t.trans; $("bgSolid").textContent = t.solid;
    $("tFormat").textContent = t.format; $("tFmtOrig").textContent = t.fmtOrig;
    $("tQuality").textContent = t.quality; $("tSuffix").textContent = t.suffix;
    $("jpgHint").textContent = t.jpgHint;
    $("jpgHint").classList.toggle("hidden", !(state.format === "jpeg" && state.bgType === "transparent"));
    $("tBatchDl").textContent = t.batchDl;
    $("tDlZip").textContent = t.dlZip; $("tDlInd").textContent = t.dlInd; $("tDlMan").textContent = t.dlMan;
    $("processBtn").textContent = state.dlMode === "manual" ? t.processOnly : t.processDl;
    $("cancelBtn").textContent = t.cancel;
    $("dlZipBtn").textContent = t.zipBtn; $("dlEachBtn").textContent = t.eachBtn;
    $("tDropTitle").textContent = t.dropTitle; $("tDropSub").textContent = t.dropSub;
    $("browseBtn").textContent = t.browse; $("sampleBtn").textContent = t.sample;
    $("tPreview").textContent = t.preview;
    $("tViewAfter").textContent = t.after; $("tViewBefore").textContent = t.before;
    $("tBgChk").textContent = t.checker; $("tBgL").textContent = t.light; $("tBgD").textContent = t.dark;
    $("tZoomFit").textContent = t.fit;
    $("tQueue").textContent = t.queue; $("addMoreBtn").textContent = t.addMore; $("clearBtn").textContent = t.clear;
    $("tColFile").textContent = t.file; $("tColDim").textContent = t.dim; $("tColSize").textContent = t.size;
    $("tColStatus").textContent = t.status; $("tColAct").textContent = t.act;
    $("themeBtn").textContent = t.theme[state.theme];
    renderQueue();
    renderPreview();
  }

  function computeTransform(sw, sh) {
    var sx = Number(state.scaleX), sy = state.scaleLocked ? sx : Number(state.scaleY);
    if (!isFinite(sx) || !isFinite(sy) || sx < 1 || sy < 1 || sx > 1000 || sy > 1000) {
      return { valid: false, err: I18N[state.lang].errScale };
    }
    var dw = Math.max(1, Math.round(sw * (sx / 100)));
    var dh = Math.max(1, Math.round(sh * (sy / 100)));
    var ow, oh, dx, dy;
    if (state.mode === "resize") {
      if (state.rsUnit === "percent") {
        var rp = Number(state.rsPct);
        if (!isFinite(rp) || rp < 1 || rp > 1000) return { valid: false, err: I18N[state.lang].errScale };
        ow = Math.max(1, Math.round(sw * (rp / 100))); oh = Math.max(1, Math.round(sh * (rp / 100)));
      } else {
        var rw0 = Math.round(Number(state.rsW)), rh0 = Math.round(Number(state.rsH));
        if (!rw0 || !rh0 || rw0 < 1 || rh0 < 1) return { valid: false, err: I18N[state.lang].errInvalid };
        if (state.rsLock) {
          var ff = Math.min(rw0 / sw, rh0 / sh);
          ow = Math.max(1, Math.round(sw * ff)); oh = Math.max(1, Math.round(sh * ff));
        } else { ow = rw0; oh = rh0; }
      }
      dw = Math.max(1, Math.round(ow * (sx / 100)));
      dh = Math.max(1, Math.round(oh * (sy / 100)));
      var af0 = ANCHORS.find(function(a) { return a[0] === state.anchor; }) || ANCHORS[4];
      dx = Math.round((ow - dw) * af0[1]); dy = Math.round((oh - dh) * af0[2]);
    } else if (state.mode === "fixed") {
      ow = Math.round(Number(state.targetW)); oh = Math.round(Number(state.targetH));
      if (!ow || !oh || ow < 1 || oh < 1) return { valid: false, err: I18N[state.lang].errInvalid };
      var af = ANCHORS.find(function(a) { return a[0] === state.anchor; }) || ANCHORS[4];
      dx = Math.round((ow - dw) * af[1]); dy = Math.round((oh - dh) * af[2]);
    } else if (state.mode === "ratio") {
      var rw = Number(state.ratioW), rh = Number(state.ratioH);
      if (!rw || !rh || rw <= 0 || rh <= 0) return { valid: false, err: I18N[state.lang].errInvalid };
      var tr = rw / rh, sr = sw / sh, bw = sw, bh = sh;
      if (state.ratioFit === "expand") {
        if (sr < tr) { bh = sh; bw = Math.round(sh * tr); } else { bw = sw; bh = Math.round(sw / tr); }
      } else {
        if (sr > tr) { bh = sh; bw = Math.round(sh * tr); } else { bw = sw; bh = Math.round(sw / tr); }
      }
      ow = bw + Math.round(Number(state.ratioAdj) || 0);
      oh = Math.round(ow / tr);
      if (ow < 1 || oh < 1) return { valid: false, err: I18N[state.lang].errCrop };
      var af2 = ANCHORS.find(function(a) { return a[0] === state.anchor; }) || ANCHORS[4];
      dx = Math.round((ow - dw) * af2[1]); dy = Math.round((oh - dh) * af2[2]);
    } else {
      var l = Math.round(Number(state.left) || 0), r = Math.round(Number(state.right) || 0);
      var t = Math.round(Number(state.top) || 0), b = Math.round(Number(state.bottom) || 0);
      ow = sw + l + r; oh = sh + t + b;
      dx = l + Math.round((sw - dw) / 2); dy = t + Math.round((sh - dh) / 2);
      if (ow < 1 || oh < 1) return { valid: false, err: I18N[state.lang].errCrop };
    }
    if (ow > 16384 || oh > 16384) return { valid: false, err: I18N[state.lang].errMax };
    var ox = Math.round(Number(state.offsetX) || 0), oy = Math.round(Number(state.offsetY) || 0);
    dx = (dx + ox) || 0; dy = (dy + oy) || 0;
    var stW = ow, stH = oh, fw = ow, fh = oh;
    if (state.mode !== "resize" && state.outRsOn) {
      if (state.outRsUnit === "percent") {
        var orp = Number(state.outRsPct);
        if (!isFinite(orp) || orp < 1 || orp > 1000) return { valid: false, err: I18N[state.lang].errScale };
        fw = Math.max(1, Math.round(stW * (orp / 100))); fh = Math.max(1, Math.round(stH * (orp / 100)));
      } else {
        var orw = Math.round(Number(state.outRsW)), orh = Math.round(Number(state.outRsH));
        if (!orw || !orh || orw < 1 || orh < 1) return { valid: false, err: I18N[state.lang].errInvalid };
        if (state.outRsLock) {
          var off = Math.min(orw / stW, orh / stH);
          fw = Math.max(1, Math.round(stW * off)); fh = Math.max(1, Math.round(stH * off));
        } else { fw = orw; fh = orh; }
      }
      if (fw > 16384 || fh > 16384) return { valid: false, err: I18N[state.lang].errMax };
    }
    return { valid: true, sw: sw, sh: sh, dw: dw, dh: dh, sx: sx, sy: sy, ox: ox, oy: oy, stW: stW, stH: stH, ow: fw, oh: fh, resized: (fw !== stW || fh !== stH), dx: dx, dy: dy };
  }
  function detectBounds(img) {
    var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    var f = Math.min(1, 1024 / Math.max(sw, sh));
    var cw = Math.max(1, Math.round(sw * f)), ch = Math.max(1, Math.round(sh * f));
    var c = document.createElement("canvas"); c.width = cw; c.height = ch;
    var g = c.getContext("2d"); g.drawImage(img, 0, 0, cw, ch);
    var d = g.getImageData(0, 0, cw, ch).data;
    var minX = cw, minY = ch, maxX = -1, maxY = -1;
    for (var y = 0; y < ch; y++) {
      for (var x = 0; x < cw; x++) {
        if (d[(y * cw + x) * 4 + 3] > 8) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    return { minX: Math.floor((minX / cw) * sw), minY: Math.floor((minY / ch) * sh), maxX: Math.min(sw, Math.ceil(((maxX + 1) / cw) * sw)), maxY: Math.min(sh, Math.ceil(((maxY + 1) / ch) * sh)) };
  }
  function computeFitPct(sw, sh, ow, oh, anchor, bounds) {
    var ratio = 0.96;
    if (!bounds) return Math.max(1, Math.min(1000, Math.floor(Math.min(ow / sw, oh / sh) * ratio * 100 + 1e-9)));
    var af = ANCHORS.find(function(a) { return a[0] === anchor; }) || ANCHORS[4];
    var mx = ow * (1 - ratio) / 2, my = oh * (1 - ratio) / 2, ms = Infinity;
    var cl = bounds.minX - sw * af[1], al = ow * af[1] - mx; if (cl < 0 && al > 0) ms = Math.min(ms, al / -cl);
    var cr = bounds.maxX - sw * af[1], ar = ow * (1 - af[1]) - mx; if (cr > 0 && ar > 0) ms = Math.min(ms, ar / cr);
    var ct = bounds.minY - sh * af[2], at = oh * af[2] - my; if (ct < 0 && at > 0) ms = Math.min(ms, at / -ct);
    var cb = bounds.maxY - sh * af[2], ab = oh * (1 - af[2]) - my; if (cb > 0 && ab > 0) ms = Math.min(ms, ab / cb);
    if (!isFinite(ms) || ms <= 0) return Math.max(1, Math.min(1000, Math.floor(Math.min(ow / sw, oh / sh) * ratio * 100 + 1e-9)));
    return Math.max(1, Math.min(1000, Math.floor(ms * 100 + 1e-9)));
  }
  function syncScaleUI() {
    var t = I18N[state.lang], b = $("scaleLockBtn");
    b.setAttribute("aria-pressed", String(state.scaleLocked));
    b.textContent = state.scaleLocked ? t.scaleLock : t.scaleUnlock;
    b.style.borderColor = state.scaleLocked ? "var(--accent)" : "var(--line)";
    b.style.background = state.scaleLocked ? "var(--accent-soft)" : "var(--surface)";
    b.style.color = state.scaleLocked ? "var(--accent)" : "var(--secondary)";
    $("scaleLockedRow").classList.toggle("hidden", !state.scaleLocked);
    $("scaleUnlockedRow").classList.toggle("hidden", state.scaleLocked);
    $("scaleRange").value = Math.max(10, Math.min(300, Math.round(Number(state.scaleX) || 100)));
    $("scalePct").value = state.scaleX;
    $("scaleWPct").value = state.scaleX;
    $("scaleHPct").value = state.scaleLocked ? state.scaleX : state.scaleY;
    $("offsetX").value = Math.round(Number(state.offsetX) || 0);
    $("offsetY").value = Math.round(Number(state.offsetY) || 0);
    $("offsetResetBtn").classList.toggle("hidden", (Number(state.offsetX) || 0) === 0 && (Number(state.offsetY) || 0) === 0);
    $("fitContentBtn").disabled = state.items.length === 0;
  }

  function outMimeFor(item) {
    if (state.format === "png") return "image/png";
    if (state.format === "webp") return "image/webp";
    if (state.format === "jpeg") return "image/jpeg";
    return item.mime;
  }
  function outNameFor(item) {
    var mime = outMimeFor(item);
    var ext = mime === "image/webp" ? ".webp" : mime === "image/jpeg" ? ".jpg" : ".png";
    var d = item.name.lastIndexOf(".");
    var base = d > 0 ? item.name.slice(0, d) : item.name;
    return base + (state.suffix || "") + ext;
  }
  function dlBlob(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
  }
  function loadImg(url) {
    return new Promise(function(res, rej) { var im = new Image(); im.onload = function() { res(im); }; im.onerror = rej; im.src = url; });
  }

  async function renderPreview() {
    var item = state.items.find(function(x) { return x.id === state.selectedId; });
    if (!item) return;
    var canvas = $("previewCanvas");
    var ctx = canvas.getContext("2d");
    var box = $("previewBox");
    box.className = "preview-box " + (state.backdrop === "checker" ? "checker" : state.backdrop === "light" ? "bg-light" : "bg-dark");
    canvas.className = "preview-canvas" + (state.zoom === "100" ? " zoom-100" : "");

    var tr = computeTransform(item.w, item.h);
    $("errorBox").classList.toggle("hidden", tr.valid);
    if (!tr.valid) $("errorBox").textContent = tr.err;

    var img = await loadImg(item.url);
    if (state.view === "before" || !tr.valid) {
      canvas.width = item.w; canvas.height = item.h;
      ctx.clearRect(0, 0, item.w, item.h);
      ctx.drawImage(img, 0, 0);
      $("previewMeta").textContent = item.name + " · " + item.w + " × " + item.h + " px · " + fmtBytes(item.size);
    } else {
      var pMime = outMimeFor(item);
      var pSolid = state.bgType === "solid" || pMime === "image/jpeg";
      var pFill = state.bgType === "solid" ? state.bgColor : "#FFFFFF";
      canvas.width = tr.ow; canvas.height = tr.oh;
      if (tr.resized) {
        var scv = document.createElement("canvas"); scv.width = tr.stW; scv.height = tr.stH;
        var scx = scv.getContext("2d");
        if (pSolid) { scx.fillStyle = pFill; scx.fillRect(0, 0, tr.stW, tr.stH); }
        else { scx.clearRect(0, 0, tr.stW, tr.stH); }
        if (tr.dw === item.w && tr.dh === item.h) { scx.drawImage(img, tr.dx, tr.dy); }
        else { scx.imageSmoothingEnabled = true; scx.imageSmoothingQuality = "high"; scx.drawImage(img, tr.dx, tr.dy, tr.dw, tr.dh); }
        if (pSolid) { ctx.fillStyle = pFill; ctx.fillRect(0, 0, tr.ow, tr.oh); }
        else { ctx.clearRect(0, 0, tr.ow, tr.oh); }
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(scv, 0, 0, tr.ow, tr.oh);
      } else {
        if (pSolid) {
          ctx.fillStyle = pFill; ctx.fillRect(0, 0, tr.ow, tr.oh);
        } else {
          ctx.clearRect(0, 0, tr.ow, tr.oh);
        }
        if (tr.dw === item.w && tr.dh === item.h) {
          ctx.drawImage(img, tr.dx, tr.dy);
        } else {
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, tr.dx, tr.dy, tr.dw, tr.dh);
        }
      }
      var dw = tr.ow - item.w, dh = tr.oh - item.h;
      var delta = (dw >= 0 ? "+" : "") + dw + "w / " + (dh >= 0 ? "+" : "") + dh + "h";
      var stMeta = tr.resized ? (tr.stW + "×" + tr.stH + " → ") : "";
      var scMeta = (tr.sx !== 100 || tr.sy !== 100) ? " · " + (tr.sx === tr.sy ? tr.sx + "%" : tr.sx + "%×" + tr.sy + "%") : "";
      var oxMeta = (tr.ox !== 0 || tr.oy !== 0) ? " · " + (tr.ox >= 0 ? "+" : "") + tr.ox + "x / " + (tr.oy >= 0 ? "+" : "") + tr.oy + "y" : "";
      $("previewMeta").textContent = item.name + " · " + item.w + "×" + item.h + " → " + stMeta + tr.ow + "×" + tr.oh + " px (" + delta + ")" + scMeta + oxMeta;
      var ro = $("outRsReadout");
      if (state.mode !== "resize" && state.outRsOn && tr.valid) {
        ro.classList.remove("hidden");
        ro.textContent = tr.stW + " × " + tr.stH + " px → " + tr.ow + " × " + tr.oh + " px";
      } else { ro.classList.add("hidden"); }
    }
    $("previewCanvas").style.cursor = (state.view === "after" && tr.valid) ? "grab" : "default";
    $("fitContentBtn").disabled = state.items.length === 0;
    $("processBtn").disabled = state.isProcessing || state.items.length === 0 || !tr.valid;
  }

  function renderQueue() {
    var hasItems = state.items.length > 0;
    $("emptyZone").classList.toggle("hidden", hasItems);
    $("workspace").classList.toggle("hidden", !hasItems);
    var t = I18N[state.lang], tbody = $("queueBody");
    tbody.textContent = "";
    var doneCount = 0;
    state.items.forEach(function(item) {
      if (item.status === "done") doneCount++;
      var tr = document.createElement("tr");
      if (item.id === state.selectedId) tr.className = "selected";
      tr.onclick = function() { state.selectedId = item.id; renderQueue(); renderPreview(); };

      var tdFile = document.createElement("td");
      var fc = document.createElement("div"); fc.className = "file-cell";
      var th = document.createElement("img"); th.src = item.url; th.alt = item.name; th.className = "thumb checker";
      var nm = document.createElement("span"); nm.className = "file-name"; nm.textContent = item.name;
      fc.appendChild(th); fc.appendChild(nm); tdFile.appendChild(fc);

      var tf = computeTransform(item.w, item.h);
      var tdDim = document.createElement("td"); tdDim.className = "mono";
      tdDim.textContent = item.w + "×" + item.h + " → " + (tf.valid ? (tf.ow + "×" + tf.oh) : "—");

      var tdSize = document.createElement("td"); tdSize.className = "mono";
      tdSize.textContent = item.outBlob ? (fmtBytes(item.size) + " → " + fmtBytes(item.outBlob.size)) : fmtBytes(item.size);

      var tdSt = document.createElement("td");
      tdSt.textContent = item.status === "done" ? t.done : item.status === "processing" ? t.processing : item.status === "error" ? t.error : t.ready;
      tdSt.style.color = item.status === "done" ? "var(--ok)" : item.status === "error" ? "var(--err)" : "var(--muted)";

      var tdAct = document.createElement("td"); tdAct.style.textAlign = "right"; tdAct.style.whiteSpace = "nowrap";
      if (item.outBlob) {
        var dl = document.createElement("button"); dl.type = "button"; dl.className = "btn"; dl.style.padding = "4px 8px"; dl.style.fontSize = "12px"; dl.textContent = "↓";
        dl.onclick = function(ev) { ev.stopPropagation(); dlBlob(item.outBlob, item.outName); };
        tdAct.appendChild(dl);
      }
      var rm = document.createElement("button"); rm.type = "button"; rm.className = "btn btn-danger"; rm.style.padding = "4px 8px"; rm.style.fontSize = "12px"; rm.style.marginLeft = "6px"; rm.textContent = "×";
      rm.onclick = function(ev) {
        ev.stopPropagation();
        URL.revokeObjectURL(item.url);
        state.items = state.items.filter(function(x) { return x.id !== item.id; });
        if (state.selectedId === item.id) state.selectedId = state.items[0] ? state.items[0].id : null;
        renderQueue(); renderPreview();
      };
      tdAct.appendChild(rm);

      tr.appendChild(tdFile); tr.appendChild(tdDim); tr.appendChild(tdSize); tr.appendChild(tdSt); tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
    $("postActions").classList.toggle("hidden", doneCount === 0);
    $("fitContentBtn").disabled = !hasItems;
    $("processBtn").disabled = state.isProcessing || !hasItems;
  }

  async function addFiles(fileList) {
    var skipped = 0;
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i], low = f.name.toLowerCase();
      var mime = (f.type === "image/png" || low.endsWith(".png")) ? "image/png" : (f.type === "image/webp" || low.endsWith(".webp")) ? "image/webp" : (f.type === "image/jpeg" || f.type === "image/jpg" || low.endsWith(".jpg") || low.endsWith(".jpeg")) ? "image/jpeg" : null;
      if (!mime) { skipped++; continue; }
      var url = URL.createObjectURL(f);
      try {
        var im = await loadImg(url);
        state.seq++;
        var item = { id: "i-" + state.seq, file: f, name: f.name, mime: mime, size: f.size, w: im.naturalWidth, h: im.naturalHeight, url: url, status: "queued", outBlob: null, outName: null };
        state.items.push(item);
        if (!state.selectedId) state.selectedId = item.id;
      } catch (e) { URL.revokeObjectURL(url); skipped++; }
    }
    if (skipped > 0) showToast(I18N[state.lang].skipToast);
    renderQueue(); renderPreview();
  }

  async function processAll() {
    if (state.isProcessing || state.items.length === 0) return;
    state.isProcessing = true; state.cancelFlag = false;
    $("progressWrap").classList.remove("hidden");
    $("processBtn").disabled = true;
    var done = 0, total = state.items.length;
    for (var i = 0; i < total; i++) {
      if (state.cancelFlag) break;
      var item = state.items[i];
      item.status = "processing"; renderQueue();
      $("progressText").textContent = item.name;
      $("progressCount").textContent = done + " / " + total;
      $("progressFill").style.width = Math.round((done / total) * 100) + "%";
      try {
        var tr = computeTransform(item.w, item.h);
        if (!tr.valid) throw new Error(tr.err);
        var im = await loadImg(item.url);
        var mime = outMimeFor(item);
        var useSolid = state.bgType === "solid" || mime === "image/jpeg";
        var fillHex = state.bgType === "solid" ? state.bgColor : "#FFFFFF";
        var cv = document.createElement("canvas"); cv.width = tr.ow; cv.height = tr.oh;
        var cx = cv.getContext("2d");
        if (tr.resized) {
          var psc = document.createElement("canvas"); psc.width = tr.stW; psc.height = tr.stH;
          var psx = psc.getContext("2d");
          if (useSolid) { psx.fillStyle = fillHex; psx.fillRect(0, 0, tr.stW, tr.stH); }
          else { psx.clearRect(0, 0, tr.stW, tr.stH); }
          if (tr.dw === item.w && tr.dh === item.h) { psx.drawImage(im, tr.dx, tr.dy); }
          else { psx.imageSmoothingEnabled = true; psx.imageSmoothingQuality = "high"; psx.drawImage(im, tr.dx, tr.dy, tr.dw, tr.dh); }
          if (useSolid) { cx.fillStyle = fillHex; cx.fillRect(0, 0, tr.ow, tr.oh); }
          else { cx.clearRect(0, 0, tr.ow, tr.oh); }
          cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
          cx.drawImage(psc, 0, 0, tr.ow, tr.oh);
        } else {
          if (useSolid) { cx.fillStyle = fillHex; cx.fillRect(0, 0, tr.ow, tr.oh); }
          else { cx.clearRect(0, 0, tr.ow, tr.oh); }
          if (tr.dw === item.w && tr.dh === item.h) {
            cx.drawImage(im, tr.dx, tr.dy);
          } else {
            cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
            cx.drawImage(im, tr.dx, tr.dy, tr.dw, tr.dh);
          }
        }
        var blob = await new Promise(function(res, rej) { cv.toBlob(function(b) { b ? res(b) : rej(new Error("encode")); }, mime, (mime === "image/webp" || mime === "image/jpeg") ? state.quality : undefined); });
        item.outBlob = blob; item.outName = outNameFor(item); item.status = "done";
        if (state.dlMode === "individual") dlBlob(item.outBlob, item.outName);
      } catch (e) { item.status = "error"; }
      done++;
      $("progressCount").textContent = done + " / " + total;
      $("progressFill").style.width = Math.round((done / total) * 100) + "%";
      renderQueue();
    }
    state.isProcessing = false;
    $("processBtn").disabled = state.items.length === 0;
    if (!state.cancelFlag && state.dlMode === "zip") await downloadZip();
    showToast(I18N[state.lang].doneToast);
  }

  async function downloadZip() {
    var ready = state.items.filter(function(x) { return !!x.outBlob; });
    if (!ready.length) return;
    var entries = [];
    for (var i = 0; i < ready.length; i++) {
      var ab = await ready[i].outBlob.arrayBuffer();
      entries.push({ name: ready[i].outName, data: new Uint8Array(ab) });
    }
    dlBlob(buildZip(entries), "otg-image-canvas-batch.zip");
  }

  function makeSamples() {
    var specs = [
      { name: "badge-sample.png", mime: "image/png", w: 800, h: 600, c: "#2563EB", label: "PNG" },
      { name: "emblem-sample.webp", mime: "image/webp", w: 720, h: 720, c: "#0F172A", label: "WEBP" }
    ];
    Promise.all(specs.map(function(s) {
      return new Promise(function(res) {
        var c = document.createElement("canvas"); c.width = s.w; c.height = s.h;
        var g = c.getContext("2d"); g.clearRect(0, 0, s.w, s.h);
        g.fillStyle = s.c; g.beginPath(); g.roundRect(120, 120, s.w - 240, s.h - 240, 48); g.fill();
        g.fillStyle = "#FFFFFF"; g.font = "700 48px sans-serif"; g.textAlign = "center"; g.fillText(s.label, s.w / 2, s.h / 2 + 16);
        c.toBlob(function(b) { res(new File([b], s.name, { type: s.mime })); }, s.mime, 0.94);
      });
    })).then(addFiles);
  }

  function syncAnchorButtons() {
    document.querySelectorAll(".anchor-btn").forEach(function(el) {
      el.classList.toggle("active", el.dataset.anchor === state.anchor);
    });
  }
  function buildAnchorGrid(container) {
    ANCHORS.forEach(function(a) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.anchor = a[0];
      b.className = "anchor-btn" + (a[0] === state.anchor ? " active" : "");
      b.title = a[0].toUpperCase();
      var d = document.createElement("span"); d.className = "dot"; b.appendChild(d);
      b.onclick = function() {
        state.anchor = a[0]; syncAnchorButtons(); renderQueue(); renderPreview();
      };
      container.appendChild(b);
    });
  }
  buildAnchorGrid($("anchorGrid"));
  buildAnchorGrid($("ratioAnchorGrid"));

  // Wire controls
  $("langEn").onclick = function() { state.lang = "en"; localStorage.setItem("cf_lang", "en"); applyLang(); };
  $("langId").onclick = function() { state.lang = "id"; localStorage.setItem("cf_lang", "id"); applyLang(); };
  $("themeBtn").onclick = function() {
    var order = ["system", "light", "dark"];
    state.theme = order[(order.indexOf(state.theme) + 1) % 3];
    localStorage.setItem("cf_theme", state.theme);
    applyTheme();
  };
  function switchMode(mode) {
    state.mode = mode;
    $("modeFixed").classList.toggle("active", mode === "fixed");
    $("modeRel").classList.toggle("active", mode === "relative");
    $("modeRatio").classList.toggle("active", mode === "ratio");
    $("modeResize").classList.toggle("active", mode === "resize");
    $("fixedPane").classList.toggle("hidden", mode !== "fixed");
    $("relPane").classList.toggle("hidden", mode !== "relative");
    $("ratioPane").classList.toggle("hidden", mode !== "ratio");
    $("resizePane").classList.toggle("hidden", mode !== "resize");
    $("outputResizeWrap").classList.toggle("hidden", mode === "resize");
    renderQueue(); renderPreview();
  }
  $("modeFixed").onclick = function() { switchMode("fixed"); };
  $("modeRel").onclick = function() { switchMode("relative"); };
  $("modeRatio").onclick = function() { switchMode("ratio"); };
  $("modeResize").onclick = function() { switchMode("resize"); };
  $("rsUnitPct").onclick = function() {
    state.rsUnit = "percent"; $("rsUnitPct").classList.add("active"); $("rsUnitPx").classList.remove("active");
    $("rsPctRow").classList.remove("hidden"); $("rsPxRow").classList.add("hidden"); renderQueue(); renderPreview();
  };
  $("rsUnitPx").onclick = function() {
    state.rsUnit = "pixels"; $("rsUnitPx").classList.add("active"); $("rsUnitPct").classList.remove("active");
    $("rsPxRow").classList.remove("hidden"); $("rsPctRow").classList.add("hidden");
    var it = state.items.find(function(x) { return x.id === state.selectedId; });
    if (it && state.rsLock) { state.rsW = it.w; state.rsH = it.h; $("rsW").value = it.w; $("rsH").value = it.h; }
    renderQueue(); renderPreview();
  };
  $("rsPctRange").oninput = function(e) { state.rsPct = Number(e.target.value); $("rsPctInput").value = state.rsPct; renderQueue(); renderPreview(); };
  $("rsPctInput").oninput = function(e) { state.rsPct = e.target.value === "" ? 0 : Number(e.target.value); $("rsPctRange").value = Math.max(10, Math.min(300, Math.round(Number(state.rsPct) || 100))); renderQueue(); renderPreview(); };
  document.querySelectorAll("#rsPctPresets button[data-rp]").forEach(function(btn) {
    btn.onclick = function() { state.rsPct = Number(btn.dataset.rp); $("rsPctInput").value = state.rsPct; $("rsPctRange").value = Math.max(10, Math.min(300, state.rsPct)); renderQueue(); renderPreview(); };
  });
  $("rsLock").onchange = function(e) { state.rsLock = e.target.checked; renderQueue(); renderPreview(); };
  $("rsW").oninput = function(e) {
    var v = Number(e.target.value), it = state.items.find(function(x) { return x.id === state.selectedId; });
    state.rsW = v;
    if (state.rsLock && it && v > 0) { state.rsH = Math.max(1, Math.round(v * (it.h / it.w))); $("rsH").value = state.rsH; }
    renderQueue(); renderPreview();
  };
  $("rsH").oninput = function(e) {
    var v = Number(e.target.value), it = state.items.find(function(x) { return x.id === state.selectedId; });
    state.rsH = v;
    if (state.rsLock && it && v > 0) { state.rsW = Math.max(1, Math.round(v * (it.w / it.h))); $("rsW").value = state.rsW; }
    renderQueue(); renderPreview();
  };
  $("outRsEnabled").onchange = function(e) {
    state.outRsOn = e.target.checked;
    $("outRsBody").classList.toggle("hidden", !state.outRsOn);
    if (state.outRsOn && state.outRsUnit === "pixels") {
      var it0 = state.items.find(function(x) { return x.id === state.selectedId; });
      if (it0) { var tr0 = computeTransform(it0.w, it0.h); if (tr0.valid && tr0.stW > 0) { state.outRsW = tr0.stW; state.outRsH = tr0.stH; $("outRsW").value = tr0.stW; $("outRsH").value = tr0.stH; } }
    }
    renderQueue(); renderPreview();
  };
  $("outRsUnitPct").onclick = function() {
    state.outRsUnit = "percent"; $("outRsUnitPct").classList.add("active"); $("outRsUnitPx").classList.remove("active");
    $("outRsPctRow").classList.remove("hidden"); $("outRsPxRow").classList.add("hidden"); renderQueue(); renderPreview();
  };
  $("outRsUnitPx").onclick = function() {
    state.outRsUnit = "pixels"; $("outRsUnitPx").classList.add("active"); $("outRsUnitPct").classList.remove("active");
    $("outRsPxRow").classList.remove("hidden"); $("outRsPctRow").classList.add("hidden");
    var it1 = state.items.find(function(x) { return x.id === state.selectedId; });
    if (it1 && state.outRsLock) { var tr1 = computeTransform(it1.w, it1.h); if (tr1.stW > 0) { state.outRsW = tr1.stW; state.outRsH = tr1.stH; $("outRsW").value = tr1.stW; $("outRsH").value = tr1.stH; } }
    renderQueue(); renderPreview();
  };
  $("outRsPctRange").oninput = function(e) { state.outRsPct = Number(e.target.value); $("outRsPctInput").value = state.outRsPct; renderQueue(); renderPreview(); };
  $("outRsPctInput").oninput = function(e) { state.outRsPct = e.target.value === "" ? 0 : Number(e.target.value); $("outRsPctRange").value = Math.max(10, Math.min(300, Math.round(Number(state.outRsPct) || 100))); renderQueue(); renderPreview(); };
  document.querySelectorAll("#outRsPctPresets button[data-orp]").forEach(function(btn) {
    btn.onclick = function() { state.outRsPct = Number(btn.dataset.orp); $("outRsPctInput").value = state.outRsPct; $("outRsPctRange").value = Math.max(10, Math.min(300, state.outRsPct)); renderQueue(); renderPreview(); };
  });
  $("outRsLock").onchange = function(e) { state.outRsLock = e.target.checked; renderQueue(); renderPreview(); };
  $("outRsW").oninput = function(e) {
    var v = Number(e.target.value), it2 = state.items.find(function(x) { return x.id === state.selectedId; });
    state.outRsW = v;
    if (state.outRsLock && it2 && v > 0) {
      var tr2 = computeTransform(it2.w, it2.h);
      if (tr2.stW > 0 && tr2.stH > 0) { state.outRsH = Math.max(1, Math.round(v * (tr2.stH / tr2.stW))); $("outRsH").value = state.outRsH; }
    }
    renderQueue(); renderPreview();
  };
  $("outRsH").oninput = function(e) {
    var v = Number(e.target.value), it3 = state.items.find(function(x) { return x.id === state.selectedId; });
    state.outRsH = v;
    if (state.outRsLock && it3 && v > 0) {
      var tr3 = computeTransform(it3.w, it3.h);
      if (tr3.stW > 0 && tr3.stH > 0) { state.outRsW = Math.max(1, Math.round(v * (tr3.stW / tr3.stH))); $("outRsW").value = state.outRsW; }
    }
    renderQueue(); renderPreview();
  };
  $("targetW").oninput = function(e) { state.targetW = e.target.value; renderQueue(); renderPreview(); };
  $("targetH").oninput = function(e) { state.targetH = e.target.value; renderQueue(); renderPreview(); };
  document.querySelectorAll(".presets button[data-w]").forEach(function(btn) {
    btn.onclick = function() {
      state.targetW = Number(btn.dataset.w); state.targetH = Number(btn.dataset.h);
      $("targetW").value = state.targetW; $("targetH").value = state.targetH;
      renderQueue(); renderPreview();
    };
  });
  $("ratioW").oninput = function(e) { state.ratioW = e.target.value; renderQueue(); renderPreview(); };
  $("ratioH").oninput = function(e) { state.ratioH = e.target.value; renderQueue(); renderPreview(); };
  $("ratioAdj").oninput = function(e) { state.ratioAdj = e.target.value; renderQueue(); renderPreview(); };
  $("fitExpand").onclick = function() { state.ratioFit = "expand"; $("fitExpand").classList.add("active"); $("fitCrop").classList.remove("active"); renderQueue(); renderPreview(); };
  $("fitCrop").onclick = function() { state.ratioFit = "crop"; $("fitCrop").classList.add("active"); $("fitExpand").classList.remove("active"); renderQueue(); renderPreview(); };
  document.querySelectorAll("#ratioPresets button[data-rw]").forEach(function(btn) {
    btn.onclick = function() {
      state.ratioW = Number(btn.dataset.rw); state.ratioH = Number(btn.dataset.rh);
      $("ratioW").value = state.ratioW; $("ratioH").value = state.ratioH;
      renderQueue(); renderPreview();
    };
  });
  $("scaleLockBtn").onclick = function() {
    state.scaleLocked = !state.scaleLocked;
    if (state.scaleLocked) state.scaleY = state.scaleX;
    syncScaleUI(); renderQueue(); renderPreview();
  };
  $("scaleRange").oninput = function(e) {
    state.scaleX = state.scaleY = Number(e.target.value);
    syncScaleUI(); renderQueue(); renderPreview();
  };
  $("scalePct").oninput = function(e) {
    state.scaleX = state.scaleY = e.target.value === "" ? 0 : Number(e.target.value);
    $("scaleRange").value = Math.max(10, Math.min(300, Math.round(Number(state.scaleX) || 100)));
    $("scaleWPct").value = state.scaleX; $("scaleHPct").value = state.scaleX;
    renderQueue(); renderPreview();
  };
  $("scaleWPct").oninput = function(e) {
    state.scaleX = e.target.value === "" ? 0 : Number(e.target.value);
    renderQueue(); renderPreview();
  };
  $("scaleHPct").oninput = function(e) {
    state.scaleY = e.target.value === "" ? 0 : Number(e.target.value);
    renderQueue(); renderPreview();
  };
  document.querySelectorAll("#scalePresets button[data-sc]").forEach(function(btn) {
    btn.onclick = function() {
      state.scaleX = state.scaleY = Number(btn.dataset.sc);
      syncScaleUI(); renderQueue(); renderPreview();
    };
  });
  $("fitContentBtn").onclick = async function() {
    var item = state.items.find(function(x) { return x.id === state.selectedId; });
    if (!item) return;
    var tr = computeTransform(item.w, item.h);
    if (!tr.valid || tr.ow < 1 || tr.oh < 1) return;
    var im = await loadImg(item.url);
    var rawBounds = detectBounds(im);
    var refW = state.mode === "resize" ? tr.stW : item.w;
    var refH = state.mode === "resize" ? tr.stH : item.h;
    var bounds = (rawBounds && state.mode === "resize") ? {
      minX: Math.floor((rawBounds.minX / item.w) * tr.stW),
      minY: Math.floor((rawBounds.minY / item.h) * tr.stH),
      maxX: Math.ceil((rawBounds.maxX / item.w) * tr.stW),
      maxY: Math.ceil((rawBounds.maxY / item.h) * tr.stH)
    } : rawBounds;
    var pct = computeFitPct(refW, refH, tr.stW, tr.stH, state.anchor, bounds);
    state.scaleLocked = true; state.scaleX = state.scaleY = pct;
    state.offsetX = 0; state.offsetY = 0;
    syncScaleUI(); renderQueue(); renderPreview();
  };
  $("offsetX").oninput = function(e) {
    state.offsetX = (e.target.value === "" || e.target.value === "-") ? 0 : Math.round(Number(e.target.value) || 0);
    $("offsetResetBtn").classList.toggle("hidden", state.offsetX === 0 && state.offsetY === 0);
    renderQueue(); renderPreview();
  };
  $("offsetY").oninput = function(e) {
    state.offsetY = (e.target.value === "" || e.target.value === "-") ? 0 : Math.round(Number(e.target.value) || 0);
    $("offsetResetBtn").classList.toggle("hidden", state.offsetX === 0 && state.offsetY === 0);
    renderQueue(); renderPreview();
  };
  $("offsetResetBtn").onclick = function() {
    state.offsetX = 0; state.offsetY = 0;
    syncScaleUI(); renderQueue(); renderPreview();
  };
  var pDrag = null;
  $("previewCanvas").addEventListener("pointerdown", function(e) {
    if (state.view !== "after" || !state.selectedId || e.button !== 0) return;
    var cv = $("previewCanvas"), r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var curIt = state.items.find(function(x) { return x.id === state.selectedId; });
    var curTr = curIt ? computeTransform(curIt.w, curIt.h) : null;
    var bw = (curTr && curTr.resized) ? curTr.stW : cv.width;
    var bh = (curTr && curTr.resized) ? curTr.stH : cv.height;
    cv.setPointerCapture(e.pointerId);
    pDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: Number(state.offsetX) || 0, oy: Number(state.offsetY) || 0, rx: bw / r.width, ry: bh / r.height };
    cv.style.cursor = "grabbing";
  });
  $("previewCanvas").addEventListener("pointermove", function(e) {
    if (!pDrag || pDrag.id !== e.pointerId) return;
    state.offsetX = Math.round(pDrag.ox + (e.clientX - pDrag.sx) * pDrag.rx);
    state.offsetY = Math.round(pDrag.oy + (e.clientY - pDrag.sy) * pDrag.ry);
    syncScaleUI(); renderPreview();
  });
  function endPDrag(e) {
    if (!pDrag || pDrag.id !== e.pointerId) return;
    pDrag = null; $("previewCanvas").style.cursor = state.view === "after" ? "grab" : "default";
  }
  $("previewCanvas").addEventListener("pointerup", endPDrag);
  $("previewCanvas").addEventListener("pointercancel", endPDrag);
  ["mTop", "mRight", "mBottom", "mLeft"].forEach(function(id) {
    $(id).oninput = function(e) {
      var val = Number(e.target.value) || 0;
      if ($("linkSides").checked) {
        state.top = state.right = state.bottom = state.left = val;
        $("mTop").value = $("mRight").value = $("mBottom").value = $("mLeft").value = val;
      } else {
        if (id === "mTop") state.top = val;
        if (id === "mRight") state.right = val;
        if (id === "mBottom") state.bottom = val;
        if (id === "mLeft") state.left = val;
      }
      renderQueue(); renderPreview();
    };
  });
  $("bgTrans").onclick = function() { state.bgType = "transparent"; $("bgTrans").classList.add("active"); $("bgSolid").classList.remove("active"); $("colorRow").classList.add("hidden"); $("jpgHint").classList.toggle("hidden", state.format !== "jpeg"); renderPreview(); };
  $("bgSolid").onclick = function() { state.bgType = "solid"; $("bgSolid").classList.add("active"); $("bgTrans").classList.remove("active"); $("colorRow").classList.remove("hidden"); $("jpgHint").classList.add("hidden"); renderPreview(); };
  $("bgColor").oninput = function(e) { state.bgColor = e.target.value.toUpperCase(); $("bgHex").value = state.bgColor; renderPreview(); };
  $("bgHex").oninput = function(e) { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) { state.bgColor = e.target.value.toUpperCase(); $("bgColor").value = state.bgColor; renderPreview(); } };
  $("formatSel").onchange = function(e) { state.format = e.target.value; $("qualityRow").classList.toggle("hidden", state.format === "png"); $("jpgHint").classList.toggle("hidden", !(state.format === "jpeg" && state.bgType === "transparent")); renderQueue(); renderPreview(); };
  $("qualityRange").oninput = function(e) { state.quality = Number(e.target.value) / 100; $("qualityVal").textContent = e.target.value + "%"; };
  $("suffixInput").oninput = function(e) { state.suffix = e.target.value; };
  document.querySelectorAll("[data-dl]").forEach(function(btn) {
    btn.onclick = function() {
      state.dlMode = btn.dataset.dl;
      document.querySelectorAll("[data-dl]").forEach(function(b) { b.classList.toggle("active", b === btn); });
      $("processBtn").textContent = state.dlMode === "manual" ? I18N[state.lang].processOnly : I18N[state.lang].processDl;
    };
  });
  document.querySelectorAll("[data-view]").forEach(function(btn) {
    btn.onclick = function() {
      state.view = btn.dataset.view;
      document.querySelectorAll("[data-view]").forEach(function(b) { b.classList.toggle("active", b === btn); });
      renderPreview();
    };
  });
  document.querySelectorAll("[data-bg]").forEach(function(btn) {
    btn.onclick = function() {
      state.backdrop = btn.dataset.bg;
      document.querySelectorAll("[data-bg]").forEach(function(b) { b.classList.toggle("active", b === btn); });
      renderPreview();
    };
  });
  document.querySelectorAll("[data-zoom]").forEach(function(btn) {
    btn.onclick = function() {
      state.zoom = btn.dataset.zoom;
      document.querySelectorAll("[data-zoom]").forEach(function(b) { b.classList.toggle("active", b === btn); });
      renderPreview();
    };
  });

  $("browseBtn").onclick = function() { $("fileInput").click(); };
  $("addMoreBtn").onclick = function() { $("fileInput").click(); };
  $("fileInput").onchange = function(e) { if (e.target.files.length) addFiles(e.target.files); e.target.value = ""; };
  $("sampleBtn").onclick = makeSamples;
  $("clearBtn").onclick = function() {
    state.items.forEach(function(x) { URL.revokeObjectURL(x.url); });
    state.items = []; state.selectedId = null; $("progressWrap").classList.add("hidden");
    renderQueue();
  };
  $("processBtn").onclick = processAll;
  $("cancelBtn").onclick = function() { state.cancelFlag = true; };
  $("dlZipBtn").onclick = downloadZip;
  $("dlEachBtn").onclick = function() { state.items.forEach(function(x) { if (x.outBlob) dlBlob(x.outBlob, x.outName); }); };

  var dragDepth = 0;
  window.addEventListener("dragenter", function(e) { e.preventDefault(); dragDepth++; $("dragOverlay").classList.remove("hidden"); });
  window.addEventListener("dragleave", function(e) { e.preventDefault(); dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $("dragOverlay").classList.add("hidden"); });
  window.addEventListener("dragover", function(e) { e.preventDefault(); });
  window.addEventListener("drop", function(e) {
    e.preventDefault(); dragDepth = 0; $("dragOverlay").classList.add("hidden");
    if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  var PRESET_KEYS = ["mode","targetW","targetH","anchor","top","right","bottom","left","linked","ratioW","ratioH","ratioFit","ratioAdj","rsUnit","rsPct","rsW","rsH","rsLock","outRsOn","outRsUnit","outRsPct","outRsW","outRsH","outRsLock","scaleX","scaleY","scaleLocked","offsetX","offsetY","bgType","bgColor","format","quality","suffix","dlMode"];
  var userPresets = [];
  try { var rawP = JSON.parse(localStorage.getItem("cf_presets") || "[]"); if (Array.isArray(rawP)) userPresets = rawP; } catch (e) {}
  function savePresetsStore() { try { localStorage.setItem("cf_presets", JSON.stringify(userPresets)); } catch (e) {} }
  function snapshotSettings() { var s = {}; PRESET_KEYS.forEach(function(k) { s[k] = state[k]; }); return s; }
  function presetSummary(s) {
    var parts = [];
    if (s.mode === "fixed") parts.push(s.targetW + "×" + s.targetH);
    else if (s.mode === "ratio") parts.push(s.ratioW + ":" + s.ratioH + (Number(s.ratioAdj) ? (Number(s.ratioAdj) > 0 ? " +" : " ") + s.ratioAdj : ""));
    else if (s.mode === "relative") parts.push("Margin " + s.top + "/" + s.right + "/" + s.bottom + "/" + s.left);
    else parts.push(s.rsUnit === "percent" ? ("Resize " + s.rsPct + "%") : ("Resize " + s.rsW + "×" + s.rsH));
    if (s.mode !== "resize" && s.outRsOn) parts.push("→ " + (s.outRsUnit === "percent" ? s.outRsPct + "%" : s.outRsW + "×" + s.outRsH));
    return parts.join(" · ");
  }
  function applyPresetSettings(s) {
    PRESET_KEYS.forEach(function(k) { if (s[k] !== undefined) state[k] = s[k]; });
    $("targetW").value = state.targetW; $("targetH").value = state.targetH;
    $("mTop").value = state.top; $("mRight").value = state.right; $("mBottom").value = state.bottom; $("mLeft").value = state.left; $("linkSides").checked = !!state.linked;
    $("ratioW").value = state.ratioW; $("ratioH").value = state.ratioH; $("ratioAdj").value = state.ratioAdj;
    $("fitExpand").classList.toggle("active", state.ratioFit !== "crop"); $("fitCrop").classList.toggle("active", state.ratioFit === "crop");
    $("rsUnitPct").classList.toggle("active", state.rsUnit !== "pixels"); $("rsUnitPx").classList.toggle("active", state.rsUnit === "pixels");
    $("rsPctRow").classList.toggle("hidden", state.rsUnit === "pixels"); $("rsPxRow").classList.toggle("hidden", state.rsUnit !== "pixels");
    $("rsPctRange").value = Math.max(10, Math.min(300, Math.round(Number(state.rsPct) || 100))); $("rsPctInput").value = state.rsPct;
    $("rsW").value = state.rsW; $("rsH").value = state.rsH; $("rsLock").checked = !!state.rsLock;
    $("outRsEnabled").checked = !!state.outRsOn; $("outRsBody").classList.toggle("hidden", !state.outRsOn);
    $("outRsUnitPct").classList.toggle("active", state.outRsUnit !== "pixels"); $("outRsUnitPx").classList.toggle("active", state.outRsUnit === "pixels");
    $("outRsPctRow").classList.toggle("hidden", state.outRsUnit === "pixels"); $("outRsPxRow").classList.toggle("hidden", state.outRsUnit !== "pixels");
    $("outRsPctRange").value = Math.max(10, Math.min(300, Math.round(Number(state.outRsPct) || 100))); $("outRsPctInput").value = state.outRsPct;
    $("outRsW").value = state.outRsW; $("outRsH").value = state.outRsH; $("outRsLock").checked = !!state.outRsLock;
    $("bgTrans").classList.toggle("active", state.bgType !== "solid"); $("bgSolid").classList.toggle("active", state.bgType === "solid");
    $("colorRow").classList.toggle("hidden", state.bgType !== "solid"); $("bgColor").value = state.bgColor; $("bgHex").value = state.bgColor;
    $("formatSel").value = state.format; $("qualityRow").classList.toggle("hidden", state.format === "png"); $("jpgHint").classList.toggle("hidden", !(state.format === "jpeg" && state.bgType === "transparent"));
    $("qualityRange").value = Math.round((Number(state.quality) || 0.92) * 100); $("qualityVal").textContent = $("qualityRange").value + "%";
    $("suffixInput").value = state.suffix || "";
    document.querySelectorAll("[data-dl]").forEach(function(b) { b.classList.toggle("active", b.dataset.dl === state.dlMode); });
    $("processBtn").textContent = state.dlMode === "manual" ? I18N[state.lang].processOnly : I18N[state.lang].processDl;
    syncAnchorButtons(); syncScaleUI(); switchMode(state.mode);
  }
  function renderUserPresets() {
    var list = $("userPresetsList"); list.textContent = "";
    $("noPresetsHint").classList.toggle("hidden", userPresets.length > 0);
    userPresets.forEach(function(p) {
      var row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:8px;padding:5px 8px;background:var(--canvas)";
      var btn = document.createElement("button"); btn.type = "button";
      btn.style.cssText = "flex:1;min-width:0;text-align:left;border:0;background:transparent;padding:0;cursor:pointer;color:var(--ink)";
      var nm = document.createElement("div"); nm.textContent = p.name; nm.style.cssText = "font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
      var sm = document.createElement("div"); sm.className = "mono"; sm.textContent = presetSummary(p.settings || {}); sm.style.cssText = "font-size:10px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
      btn.appendChild(nm); btn.appendChild(sm);
      btn.onclick = function() { applyPresetSettings(p.settings || {}); showToast(I18N[state.lang].presetApplied + " (" + p.name + ")"); };
      var rm = document.createElement("button"); rm.type = "button"; rm.className = "btn btn-danger"; rm.textContent = "×"; rm.style.cssText = "padding:2px 6px;font-size:12px";
      rm.onclick = function(ev) { ev.stopPropagation(); userPresets = userPresets.filter(function(x) { return x.id !== p.id; }); savePresetsStore(); renderUserPresets(); showToast(I18N[state.lang].presetDeleted); };
      row.appendChild(btn); row.appendChild(rm); list.appendChild(row);
    });
  }
  $("openPresetBtn").onclick = function() { $("presetForm").classList.toggle("hidden"); if (!$("presetForm").classList.contains("hidden")) $("presetNameInput").focus(); };
  $("presetForm").onsubmit = function(e) {
    e.preventDefault();
    var name = ($("presetNameInput").value || "").trim().slice(0, 60);
    if (!name) return;
    var low = name.toLowerCase(), idx = userPresets.findIndex(function(x) { return x.name.toLowerCase() === low; });
    var snap = snapshotSettings();
    if (idx >= 0) { userPresets[idx].name = name; userPresets[idx].settings = snap; showToast(I18N[state.lang].presetUpdated); }
    else { userPresets.unshift({ id: "p-" + Date.now(), name: name, settings: snap }); showToast(I18N[state.lang].presetSaved); }
    savePresetsStore(); $("presetNameInput").value = ""; $("presetForm").classList.add("hidden"); renderUserPresets();
  };

  renderUserPresets();
  applyTheme();
  applyLang();
})();
</script>
</body>
</html>`;
}
