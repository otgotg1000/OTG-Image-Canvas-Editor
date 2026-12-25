import type { AnchorPosition, Language } from '../types';

export interface Translations {
  exportHtml: string;
  installApp: string;
  installIos: string;
  iosGuideTitle: string;
  iosGuideStep1: string;
  iosGuideStep2: string;
  close: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  offlineBanner: string;

  // Controls
  userPresetsHeading: string;
  savePresetBtn: string;
  saveNewPresetBtn: string;
  presetNamePlaceholder: string;
  presetSavedToast: string;
  presetUpdatedToast: string;
  presetAppliedToast: string;
  presetDeletedToast: string;
  noPresetsHint: string;
  deletePresetAria: string;
  canvasSizeHeading: string;
  modeFixed: string;
  modeRelative: string;
  modeRatio: string;
  modeResize: string;
  resizeUnitPercent: string;
  resizeUnitPixels: string;
  resizePercentLabel: string;
  resizeHint: string;
  outputResizeHeading: string;
  outputResizeHint: string;
  widthLabel: string;
  heightLabel: string;
  lockRatio: string;
  ratioLabel: string;
  ratioWidthLabel: string;
  ratioHeightLabel: string;
  ratioFitLabel: string;
  ratioExpand: string;
  ratioCrop: string;
  ratioAdjustLabel: string;
  ratioHint: string;
  swapRatio: string;
  presetsLabel: string;
  swapDimensions: string;
  anchorLabel: string;
  linkSides: string;
  topLabel: string;
  rightLabel: string;
  bottomLabel: string;
  leftLabel: string;
  marginHint: string;
  resetMargins: string;

  // Content scale
  contentScaleHeading: string;
  scaleLabel: string;
  scaleWidthLabel: string;
  scaleHeightLabel: string;
  scaleLockLabel: string;
  scaleFitBtn: string;
  scaleFitTitle: string;
  scaleResetBtn: string;
  scaleHint: string;
  contentMetaLabel: string;
  offsetHeading: string;
  offsetXLabel: string;
  offsetYLabel: string;
  offsetResetBtn: string;
  offsetHint: string;
  dragCanvasTitle: string;

  // Background & output
  outputHeading: string;
  backgroundLabel: string;
  bgTransparent: string;
  bgSolid: string;
  formatLabel: string;
  formatOriginal: string;
  formatPng: string;
  formatWebp: string;
  formatJpg: string;
  jpgTransparencyHint: string;
  qualityLabel: string;
  suffixLabel: string;
  suffixPlaceholder: string;

  // Download options
  batchDownloadLabel: string;
  dlZip: string;
  dlIndividual: string;
  dlManual: string;
  processDownloadBtn: string;
  processOnlyBtn: string;
  processingBtn: string;
  cancelBtn: string;
  downloadZipBtn: string;
  downloadAllBtn: string;

  // Errors & validation
  errInvalidDimensions: string;
  errInvalidScale: string;
  errCropExceeds: string;
  errExceedsMax: string;
  errUnsupportedFiles: string;
  errDecodeFailed: string;

  // Dropzone & Empty State
  dropTitle: string;
  dropSubtitle: string;
  dropOverlayTitle: string;
  browseBtn: string;
  loadSamplesBtn: string;
  addMoreBtn: string;
  clearQueueBtn: string;

  // Preview
  previewHeading: string;
  viewAfter: string;
  viewBefore: string;
  viewSplit: string;
  zoomFit: string;
  zoom100: string;
  backdropChecker: string;
  backdropLight: string;
  backdropDark: string;
  guidesLabel: string;
  originalLabel: string;
  outputLabel: string;
  addedLabel: string;
  croppedLabel: string;
  noChangesLabel: string;

  // Queue
  queueHeading: string;
  filterAll: string;
  filterReady: string;
  filterDone: string;
  filterError: string;
  searchPlaceholder: string;
  statusQueued: string;
  statusProcessing: string;
  statusDone: string;
  statusError: string;
  removeItemAria: string;
  downloadItemAria: string;
  selectItemAria: string;
  noMatchesFilter: string;
  colFile: string;
  colDimensions: string;
  colSize: string;
  colStatus: string;
  colActions: string;

  // Progress & Notifications
  progressProcessing: string;
  progressDone: string;
  progressCanceled: string;
  exportedHtmlToast: string;
  samplesLoadedToast: string;
  zipDownloadedToast: string;

  anchors: Record<AnchorPosition, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    exportHtml: 'Export HTML',
    installApp: 'Install App',
    installIos: 'Install on iOS',
    iosGuideTitle: 'Install on iPhone or iPad',
    iosGuideStep1: 'Tap the Share button in Safari toolbar.',
    iosGuideStep2: 'Scroll down and choose Add to Home Screen.',
    close: 'Close',
    themeLabel: 'Switch theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    offlineBanner: 'Offline mode — all image processing runs locally on your device.',

    userPresetsHeading: 'My Presets',
    savePresetBtn: 'Save',
    saveNewPresetBtn: 'Save current',
    presetNamePlaceholder: 'Preset name...',
    presetSavedToast: 'Preset saved.',
    presetUpdatedToast: 'Preset updated.',
    presetAppliedToast: 'Preset applied.',
    presetDeletedToast: 'Preset deleted.',
    noPresetsHint: 'Save your current settings for one-click reuse.',
    deletePresetAria: 'Delete preset',
    canvasSizeHeading: 'Canvas Size',
    modeFixed: 'Fixed',
    modeRelative: 'Relative',
    modeRatio: 'Ratio',
    modeResize: 'Resize',
    resizeUnitPercent: 'Percent (%)',
    resizeUnitPixels: 'Pixels (px)',
    resizePercentLabel: 'Canvas scale (%)',
    resizeHint: 'Scales both the canvas and image together with no cropping.',
    outputResizeHeading: 'Resize final output',
    outputResizeHint: 'Scales the full canvas after framing so added space or ratio is kept.',
    widthLabel: 'Width (px)',
    heightLabel: 'Height (px)',
    lockRatio: 'Lock ratio',
    ratioLabel: 'Aspect ratio',
    ratioWidthLabel: 'Ratio W',
    ratioHeightLabel: 'Ratio H',
    ratioFitLabel: 'Canvas fit',
    ratioExpand: 'Expand (Pad)',
    ratioCrop: 'Reduce (Crop)',
    ratioAdjustLabel: 'Adjust canvas (px)',
    ratioHint: 'Locks exact aspect ratio per image. +/- adjusts width proportionally.',
    swapRatio: 'Swap ratio',
    presetsLabel: 'Quick presets',
    swapDimensions: 'Swap width and height',
    anchorLabel: 'Anchor position',
    linkSides: 'Link all sides',
    topLabel: 'Top (px)',
    rightLabel: 'Right (px)',
    bottomLabel: 'Bottom (px)',
    leftLabel: 'Left (px)',
    marginHint: 'Positive values expand the canvas; negative values crop inward.',
    resetMargins: 'Reset',

    contentScaleHeading: 'Content Scale',
    scaleLabel: 'Scale (%)',
    scaleWidthLabel: 'Width (%)',
    scaleHeightLabel: 'Height (%)',
    scaleLockLabel: 'Lock proportional',
    scaleFitBtn: 'Fit Border',
    scaleFitTitle: 'Enlarge or shrink content to almost touch the canvas border (detects transparent subject bounds).',
    scaleResetBtn: '100%',
    scaleHint: 'Resize the subject inside the canvas without changing canvas size.',
    contentMetaLabel: 'Content',
    offsetHeading: 'Position Offset',
    offsetXLabel: 'X (px)',
    offsetYLabel: 'Y (px)',
    offsetResetBtn: 'Center',
    offsetHint: 'Drag directly on the preview or enter X/Y px.',
    dragCanvasTitle: 'Drag to reposition content inside the canvas',

    outputHeading: 'Output & Transparency',
    backgroundLabel: 'Canvas fill',
    bgTransparent: 'Transparent',
    bgSolid: 'Solid color',
    formatLabel: 'Output format',
    formatOriginal: 'Keep original',
    formatPng: 'PNG',
    formatWebp: 'WEBP',
    formatJpg: 'JPG',
    jpgTransparencyHint: 'JPG does not support transparency; empty areas will fill white.',
    qualityLabel: 'Quality (WEBP / JPG)',
    suffixLabel: 'Filename suffix',
    suffixPlaceholder: '_canvas',

    batchDownloadLabel: 'Batch download',
    dlZip: 'Auto ZIP',
    dlIndividual: 'One by one',
    dlManual: 'Manual',
    processDownloadBtn: 'Process & Download',
    processOnlyBtn: 'Process Batch',
    processingBtn: 'Processing...',
    cancelBtn: 'Cancel',
    downloadZipBtn: 'Download ZIP',
    downloadAllBtn: 'Download Each',

    errInvalidDimensions: 'Target width and height must be at least 1 px.',
    errInvalidScale: 'Content scale must be between 1% and 1000%.',
    errCropExceeds: 'Negative margins crop past the image boundary (minimum 1×1 px).',
    errExceedsMax: 'Canvas exceeds browser limit of 16,384 px per side.',
    errUnsupportedFiles: 'Skipped unsupported file(s). Only PNG, WEBP, and JPG are allowed.',
    errDecodeFailed: 'Could not read image data.',

    dropTitle: 'Drop PNG, WEBP, or JPG images here',
    dropSubtitle: 'Processed 100% locally in your browser with transparency preserved for PNG/WEBP.',
    dropOverlayTitle: 'Release to add images to batch',
    browseBtn: 'Select Images',
    loadSamplesBtn: 'Load Sample Assets',
    addMoreBtn: 'Add Images',
    clearQueueBtn: 'Clear All',

    previewHeading: 'Live Preview',
    viewAfter: 'Result',
    viewBefore: 'Original',
    viewSplit: 'Split',
    zoomFit: 'Fit',
    zoom100: '100%',
    backdropChecker: 'Checker',
    backdropLight: 'Light',
    backdropDark: 'Dark',
    guidesLabel: 'Guides',
    originalLabel: 'Original',
    outputLabel: 'Result',
    addedLabel: 'Expanded',
    croppedLabel: 'Cropped',
    noChangesLabel: 'No size change',

    queueHeading: 'Batch Queue',
    filterAll: 'All',
    filterReady: 'Ready',
    filterDone: 'Done',
    filterError: 'Error',
    searchPlaceholder: 'Filter filename...',
    statusQueued: 'Ready',
    statusProcessing: 'Processing',
    statusDone: 'Done',
    statusError: 'Error',
    removeItemAria: 'Remove',
    downloadItemAria: 'Download',
    selectItemAria: 'Preview',
    noMatchesFilter: 'No images match the current filter.',
    colFile: 'File',
    colDimensions: 'Dimensions',
    colSize: 'Size',
    colStatus: 'Status',
    colActions: 'Actions',

    progressProcessing: 'Processing batch',
    progressDone: 'Batch complete',
    progressCanceled: 'Batch canceled',
    exportedHtmlToast: 'Offline single-file HTML downloaded.',
    samplesLoadedToast: 'Loaded 3 sample PNG/WEBP assets with transparency.',
    zipDownloadedToast: 'ZIP archive downloaded.',

    anchors: {
      tl: 'Top Left',
      tc: 'Top Center',
      tr: 'Top Right',
      ml: 'Middle Left',
      mc: 'Center',
      mr: 'Middle Right',
      bl: 'Bottom Left',
      bc: 'Bottom Center',
      br: 'Bottom Right',
    },
  },
  id: {
    exportHtml: 'Ekspor HTML',
    installApp: 'Instal Aplikasi',
    installIos: 'Instal di iOS',
    iosGuideTitle: 'Instal di iPhone atau iPad',
    iosGuideStep1: 'Ketuk tombol Bagikan di bilah Safari.',
    iosGuideStep2: 'Gulir ke bawah lalu pilih Tambahkan ke Layar Utama.',
    close: 'Tutup',
    themeLabel: 'Ganti tema',
    themeSystem: 'Sistem',
    themeLight: 'Terang',
    themeDark: 'Gelap',
    offlineBanner: 'Mode offline — seluruh pemrosesan gambar berlangsung lokal di perangkat Anda.',

    userPresetsHeading: 'Preset Saya',
    savePresetBtn: 'Simpan',
    saveNewPresetBtn: 'Simpan',
    presetNamePlaceholder: 'Nama preset...',
    presetSavedToast: 'Preset disimpan.',
    presetUpdatedToast: 'Preset diperbarui.',
    presetAppliedToast: 'Preset diterapkan.',
    presetDeletedToast: 'Preset dihapus.',
    noPresetsHint: 'Simpan settingan saat ini untuk dipakai ulang sekali klik.',
    deletePresetAria: 'Hapus preset',
    canvasSizeHeading: 'Ukuran Canvas',
    modeFixed: 'Tetap',
    modeRelative: 'Margin',
    modeRatio: 'Rasio',
    modeResize: 'Resize',
    resizeUnitPercent: 'Persen (%)',
    resizeUnitPixels: 'Piksel (px)',
    resizePercentLabel: 'Skala canvas (%)',
    resizeHint: 'Mengubah ukuran canvas dan gambar bersamaan tanpa terpotong.',
    outputResizeHeading: 'Resize hasil akhir',
    outputResizeHint: 'Mengubah ukuran canvas setelah penambahan margin/rasio tanpa membuangnya.',
    widthLabel: 'Lebar (px)',
    heightLabel: 'Tinggi (px)',
    lockRatio: 'Kunci rasio',
    ratioLabel: 'Aspect ratio',
    ratioWidthLabel: 'Rasio L',
    ratioHeightLabel: 'Rasio T',
    ratioFitLabel: 'Penyesuaian canvas',
    ratioExpand: 'Perbesar (Pad)',
    ratioCrop: 'Perkecil (Crop)',
    ratioAdjustLabel: 'Ubah ukuran (px)',
    ratioHint: 'Mengunci rasio tiap gambar. Nilai +/- menyesuaikan lebar secara proporsional.',
    swapRatio: 'Tukar rasio',
    presetsLabel: 'Preset cepat',
    swapDimensions: 'Tukar lebar dan tinggi',
    anchorLabel: 'Posisi anchor',
    linkSides: 'Hubungkan semua sisi',
    topLabel: 'Atas (px)',
    rightLabel: 'Kanan (px)',
    bottomLabel: 'Bawah (px)',
    leftLabel: 'Kiri (px)',
    marginHint: 'Angka positif memperluas canvas; angka negatif memotong tepi ke dalam.',
    resetMargins: 'Reset',

    contentScaleHeading: 'Ukuran Isi (Skala)',
    scaleLabel: 'Skala (%)',
    scaleWidthLabel: 'Lebar (%)',
    scaleHeightLabel: 'Tinggi (%)',
    scaleLockLabel: 'Kunci proporsional',
    scaleFitBtn: 'Pas ke Tepi',
    scaleFitTitle: 'Sesuaikan isi agar hampir menyentuh border canvas (mendeteksi area transparan di sekitar objek).',
    scaleResetBtn: '100%',
    scaleHint: 'Ubah ukuran isi gambar di dalam canvas tanpa mengubah ukuran canvas.',
    contentMetaLabel: 'Isi',
    offsetHeading: 'Geser Posisi Isi',
    offsetXLabel: 'X (px)',
    offsetYLabel: 'Y (px)',
    offsetResetBtn: 'Tengah',
    offsetHint: 'Tarik langsung di preview atau isi nilai X/Y px.',
    dragCanvasTitle: 'Tarik untuk menggeser isi di dalam canvas',

    outputHeading: 'Output & Transparansi',
    backgroundLabel: 'Isi canvas',
    bgTransparent: 'Transparan',
    bgSolid: 'Warna solid',
    formatLabel: 'Format output',
    formatOriginal: 'Ikuti asli',
    formatPng: 'PNG',
    formatWebp: 'WEBP',
    formatJpg: 'JPG',
    jpgTransparencyHint: 'JPG tidak mendukung transparansi; area kosong diisi putih.',
    qualityLabel: 'Kualitas (WEBP / JPG)',
    suffixLabel: 'Akhiran nama file',
    suffixPlaceholder: '_canvas',

    batchDownloadLabel: 'Unduhan batch',
    dlZip: 'ZIP Otomatis',
    dlIndividual: 'Satu per satu',
    dlManual: 'Manual',
    processDownloadBtn: 'Proses & Unduh',
    processOnlyBtn: 'Proses Batch',
    processingBtn: 'Memproses...',
    cancelBtn: 'Batal',
    downloadZipBtn: 'Unduh ZIP',
    downloadAllBtn: 'Unduh Semua',

    errInvalidDimensions: 'Lebar dan tinggi target minimal 1 px.',
    errInvalidScale: 'Skala isi harus antara 1% hingga 1000%.',
    errCropExceeds: 'Margin negatif memotong habis seluruh gambar (minimal 1×1 px).',
    errExceedsMax: 'Canvas melebihi batas browser 16.384 px per sisi.',
    errUnsupportedFiles: 'File tidak didukung dilewati. Hanya PNG, WEBP, dan JPG yang diizinkan.',
    errDecodeFailed: 'Gagal membaca data gambar.',

    dropTitle: 'Tarik & lepas gambar PNG, WEBP, atau JPG di sini',
    dropSubtitle: 'Diproses 100% lokal di browser Anda dengan transparansi terjaga untuk PNG/WEBP.',
    dropOverlayTitle: 'Lepaskan untuk menambahkan ke antrean batch',
    browseBtn: 'Pilih Gambar',
    loadSamplesBtn: 'Muat Contoh Gambar',
    addMoreBtn: 'Tambah Gambar',
    clearQueueBtn: 'Hapus Semua',

    previewHeading: 'Preview Langsung',
    viewAfter: 'Hasil',
    viewBefore: 'Asli',
    viewSplit: 'Bandingkan',
    zoomFit: 'Pas',
    zoom100: '100%',
    backdropChecker: 'Kotak',
    backdropLight: 'Terang',
    backdropDark: 'Gelap',
    guidesLabel: 'Garis bantu',
    originalLabel: 'Asli',
    outputLabel: 'Hasil',
    addedLabel: 'Ditambah',
    croppedLabel: 'Dipotong',
    noChangesLabel: 'Ukuran tetap',

    queueHeading: 'Antrean Batch',
    filterAll: 'Semua',
    filterReady: 'Siap',
    filterDone: 'Selesai',
    filterError: 'Error',
    searchPlaceholder: 'Cari nama file...',
    statusQueued: 'Siap',
    statusProcessing: 'Memproses',
    statusDone: 'Selesai',
    statusError: 'Error',
    removeItemAria: 'Hapus',
    downloadItemAria: 'Unduh',
    selectItemAria: 'Preview',
    noMatchesFilter: 'Tidak ada gambar sesuai filter ini.',
    colFile: 'File',
    colDimensions: 'Dimensi',
    colSize: 'Ukuran',
    colStatus: 'Status',
    colActions: 'Aksi',

    progressProcessing: 'Memproses batch',
    progressDone: 'Batch selesai',
    progressCanceled: 'Batch dibatalkan',
    exportedHtmlToast: 'File HTML offline mandiri berhasil diunduh.',
    samplesLoadedToast: '3 contoh gambar PNG/WEBP transparan dimuat.',
    zipDownloadedToast: 'Arsip ZIP berhasil diunduh.',

    anchors: {
      tl: 'Kiri Atas',
      tc: 'Tengah Atas',
      tr: 'Kanan Atas',
      ml: 'Kiri Tengah',
      mc: 'Tengah',
      mr: 'Kanan Tengah',
      bl: 'Kiri Bawah',
      bc: 'Tengah Bawah',
      br: 'Kanan Bawah',
    },
  },
};
