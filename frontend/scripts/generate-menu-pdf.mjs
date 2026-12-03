import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { menuData, menuCategories } from '../src/data/menuData.js';
import { CAFE_INFO } from '../src/config/cafeInfo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');
const OUTPUT_PDF = path.join(PUBLIC_DIR, 'menu.pdf');
const TEMP_HTML = path.join(FRONTEND_DIR, '.tmp-menu-print.html');

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function readDataUri(relPath, mime) {
  const fullPath = path.join(PUBLIC_DIR, relPath);
  const b64 = fs.readFileSync(fullPath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function formatPriceHtml(item) {
  if (item.multi) {
    if (item.priceS != null) {
      return `<span class="price-multi"><span><b>S</b> ₹${item.priceS}</span><span><b>M</b> ₹${item.priceM}</span><span><b>L</b> ₹${item.priceL}</span></span>`;
    }
    return `<span class="price-multi"><span><b>M</b> ₹${item.priceM}</span><span><b>L</b> ₹${item.priceL}</span></span>`;
  }
  if (item.tempVariant) {
    return `<span class="price-multi"><span><b>Hot</b> ₹${item.priceHot}</span><span><b>Iced</b> ₹${item.priceCold}</span></span>`;
  }
  return `<span class="price-single">₹${item.price}</span>`;
}

function renderCategoryBlock(categoryName, items) {
  const isPizza = items.some((it) => it.multi);
  const rowsHtml = items
    .map((item) => {
      const badgeHtml = item.badge
        ? `<span class="item-tag">${escapeHtml(item.badge)}</span>`
        : '';
      return `
      <div class="menu-row">
        <div class="menu-row-top">
          <div class="menu-row-title-wrap">
            <span class="veg-square" aria-hidden="true"><span></span></span>
            <span class="item-name">${escapeHtml(item.name)}</span>
            ${badgeHtml}
          </div>
          <div class="item-price-col">${formatPriceHtml(item)}</div>
        </div>
        ${/* Descriptions omitted in 2-page print edition for larger, legible typography */ ''}
      </div>`;
    })
    .join('\n');

  return `
  <section class="category-block">
    <div class="category-head">
      <h2>${escapeHtml(categoryName)}</h2>
      ${isPizza ? '<span class="size-legend">Medium · Large</span>' : ''}
    </div>
    <div class="category-list">
      ${rowsHtml}
    </div>
  </section>`;
}

function findChromeOrEdgeExecutable() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const exe of candidates) {
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('Could not find Edge or Chrome executable to render PDF.');
}

function main() {
  const primaryLogo = readDataUri('images/brand/primary-lockup-color.png', 'image/png');
  const badgeLogo = readDataUri('images/brand/secondary-badge-light.png', 'image/png');

  const pageLayout = [
    {
      subtitle: 'Espresso Bar, Lattes, Ceremonial Matcha, Teas & Coolers',
      left: ['Classic Hot', 'Lattes', 'Matcha (Special)', 'Hot Tea'],
      right: ['Classic Cold', 'Iced Tea', 'Mojitos', 'Milk Shakes'],
      cover: true,
    },
    {
      subtitle: 'Handcrafted Pizzas, Burgers, Garlic Bread, Sandwiches, Rolls, Fries, Momos & Maggi',
      left: ['Pizza', 'Burgers', 'Garlic Bread'],
      right: ['Sandwiches', 'Rolls', 'Fries', 'Momos', 'Maggi'],
      closing: true,
    },
  ];

  // Cross-check every single category and item against menuData.js before HTML generation
  // Combos are intentionally excluded from the 2-page print menu
  const EXCLUDED_PRINT_CATEGORIES = new Set(['Combos']);
  const placedCategories = new Set();
  let renderedCount = 0;
  for (const page of pageLayout) {
    for (const cat of [...page.left, ...page.right]) {
      if (!menuData[cat]) {
        throw new Error(`Missing category in menuData: ${cat}`);
      }
      if (placedCategories.has(cat)) {
        throw new Error(`Duplicate category in PDF layout: ${cat}`);
      }
      placedCategories.add(cat);
      renderedCount += menuData[cat].length;
    }
  }

  const expectedCategories = menuCategories.filter((cat) => !EXCLUDED_PRINT_CATEGORIES.has(cat));
  const totalMenuCount = expectedCategories.reduce((sum, cat) => sum + menuData[cat].length, 0);
  if (placedCategories.size !== expectedCategories.length || renderedCount !== totalMenuCount) {
    throw new Error(
      `PDF verification mismatch: placed ${placedCategories.size}/${expectedCategories.length} categories, ${renderedCount}/${totalMenuCount} items`
    );
  }

  const closingStripHtml = `
  <section class="closing-strip">
    <div class="closing-strip-promises">
      <span><strong>Prepared Fresh After Order</strong> · No pre-cooked noodles or stale bases</span>
      <span><strong>Jain Preparation Available</strong> · No-onion, no-garlic upon request</span>
      <span><strong>Custom Add-ons &amp; Heat</strong> · Extra cheese or spice adjustments</span>
    </div>
    <div class="closing-strip-venue">
      <img src="${badgeLogo}" alt="The Moras Cafe Seal" class="closing-seal" />
      <div class="closing-venue-copy">
        <strong>${escapeHtml(CAFE_INFO.brandName)}</strong>
        <div>${escapeHtml(CAFE_INFO.hours)} · ${escapeHtml(CAFE_INFO.phoneDisplay)} · ${escapeHtml(CAFE_INFO.instagramHandle)}</div>
      </div>
    </div>
  </section>`;

  const sheetsHtml = pageLayout
    .map((page, index) => {
      const pageNum = index + 1;
      const totalPages = pageLayout.length;
      const leftHtml = page.left.map((cat) => renderCategoryBlock(cat, menuData[cat])).join('\n');
      const rightHtml = page.right.map((cat) => renderCategoryBlock(cat, menuData[cat])).join('\n');

      const headerHtml = page.cover
        ? `
        <header class="cover-masthead">
          <div class="cover-top-strip">
            <span>100% PURE VEGETARIAN</span>
            <span>SOLAPUR RD, VIJAYAPURA</span>
            <span>ESTABLISHED · BREWED WITH CHARACTER</span>
          </div>
          <div class="cover-brand-row">
            <img src="${primaryLogo}" alt="The Moras Cafe" class="cover-logo" />
            <div class="cover-title-meta">
              <div class="cover-kicker">OFFICIAL HOUSE MENU</div>
              <h1 class="cover-heading">Freshly Brewed Robusta Coffee &amp; Vegetarian Kitchen</h1>
              <p class="cover-subline">${escapeHtml(CAFE_INFO.hours)} · ${escapeHtml(CAFE_INFO.phoneDisplay)}</p>
            </div>
          </div>
        </header>`
        : `
        <header class="running-header">
          <span class="rh-brand">THE MORAS CAFE</span>
          <span class="rh-sub">${escapeHtml(page.subtitle)}</span>
        </header>`;

      return `
      <article class="pdf-sheet ${page.cover ? 'pdf-sheet--cover' : ''}">
        <div class="sheet-frame">
          ${headerHtml}
          <div class="sheet-columns ${page.closing ? 'sheet-columns--closing' : ''}">
            <div class="sheet-col">${leftHtml}</div>
            <div class="sheet-col">${rightHtml}</div>
          </div>
          ${page.closing ? closingStripHtml : ''}
          <footer class="sheet-footer">
            <span>${escapeHtml(CAFE_INFO.fullAddress)}</span>
            <span>Page ${pageNum} of ${totalPages}</span>
          </footer>
        </div>
      </article>`;
    })
    .join('\n');

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>The Moras Cafe — Official Menu</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #FAF5EF;
      color: #2C1810;
      font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif;
    }
    .pdf-sheet {
      width: 210mm;
      height: 297mm;
      padding: 6.5mm;
      background: #FAF5EF;
      page-break-after: always;
      overflow: hidden;
    }
    .pdf-sheet:last-child {
      page-break-after: auto;
    }
    .sheet-frame {
      width: 100%;
      height: 100%;
      border: 1.2pt solid #E0CCA5;
      outline: 0.4pt solid rgba(15, 61, 62, 0.25);
      outline-offset: -3pt;
      padding: 4.5mm 5mm 3.8mm;
      display: flex;
      flex-direction: column;
      background: #FAF5EF;
    }
    /* Cover Masthead */
    .cover-masthead {
      border-bottom: 1.5pt solid #0F3D3E;
      padding-bottom: 2.2mm;
      margin-bottom: 2.5mm;
    }
    .cover-top-strip {
      display: flex;
      justify-content: space-between;
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 1.1pt;
      color: #8B0000;
      border-bottom: 0.6pt solid #E8D4A8;
      padding-bottom: 1.1mm;
      margin-bottom: 1.8mm;
    }
    .cover-brand-row {
      display: flex;
      align-items: center;
      gap: 4.5mm;
    }
    .cover-logo {
      height: 12mm;
      width: auto;
      display: block;
      object-fit: contain;
    }
    .cover-title-meta {
      flex: 1;
      border-left: 0.8pt solid #E8D4A8;
      padding-left: 4mm;
    }
    .cover-kicker {
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 1.3pt;
      color: #8B0000;
      margin-bottom: 0.4mm;
    }
    .cover-heading {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13pt;
      font-weight: 700;
      color: #0F3D3E;
      margin: 0;
      line-height: 1.15;
    }
    .cover-subline {
      margin: 0.7mm 0 0;
      font-size: 7.6pt;
      font-weight: 600;
      color: #6B4C35;
    }
    /* Running Header Page 2 */
    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1.2pt solid #0F3D3E;
      padding-bottom: 1.4mm;
      margin-bottom: 2.2mm;
    }
    .rh-brand {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 11pt;
      font-weight: 800;
      color: #0F3D3E;
      letter-spacing: 0.5pt;
    }
    .rh-sub {
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.5pt;
      text-transform: uppercase;
      color: #8B0000;
    }
    /* Two-column layout */
    .sheet-columns {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
      align-items: start;
    }
    .sheet-col {
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }
    .category-block {
      break-inside: avoid;
      background: #FFFFFF;
      border: 0.7pt solid #E8D4A8;
      border-radius: 2.2mm;
      padding: 1.9mm 3mm;
    }
    .category-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1pt solid #0F3D3E;
      padding-bottom: 0.8mm;
      margin-bottom: 1.1mm;
    }
    .category-head h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 11pt;
      font-weight: 800;
      color: #0F3D3E;
      margin: 0;
    }
    .size-legend {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
      color: #6B4C35;
    }
    .category-list {
      display: flex;
      flex-direction: column;
      gap: 0.85mm;
    }
    .menu-row {
      padding-bottom: 0.75mm;
      border-bottom: 0.4pt dashed rgba(232, 212, 168, 0.9);
    }
    .menu-row:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }
    .menu-row-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.8mm;
    }
    .menu-row-title-wrap {
      display: flex;
      align-items: center;
      gap: 1.4mm;
      flex-wrap: wrap;
      min-width: 0;
    }
    .veg-square {
      width: 6.8pt;
      height: 6.8pt;
      border: 0.8pt solid #15803d;
      border-radius: 1pt;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .veg-square span {
      width: 3.2pt;
      height: 3.2pt;
      border-radius: 50%;
      background: #15803d;
    }
    .item-name {
      font-size: 9pt;
      font-weight: 700;
      color: #0F3D3E;
      line-height: 1.18;
    }
    .item-tag {
      font-size: 5.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.35pt;
      background: #FAF5EF;
      color: #8B0000;
      border: 0.5pt solid #E8D4A8;
      border-radius: 999px;
      padding: 0.25mm 1.3mm;
    }
    .item-price-col {
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      text-align: right;
    }
    .price-single {
      font-size: 9.2pt;
      font-weight: 800;
      color: #8B0000;
    }
    .price-multi {
      display: inline-flex;
      gap: 1.6mm;
      font-size: 8.2pt;
      font-weight: 700;
      color: #8B0000;
    }
    .price-multi b {
      color: #6B4C35;
      font-weight: 700;
    }
    /* Compact Hospitality & Venue Strip on Page 2 */
    .closing-strip {
      margin-top: 1.8mm;
      margin-bottom: 1.5mm;
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 2.5mm;
      align-items: stretch;
    }
    .closing-strip-promises {
      background: #FFFFFF;
      border: 0.7pt solid #E8D4A8;
      border-left: 2.5pt solid #0F3D3E;
      border-radius: 2.2mm;
      padding: 1.8mm 2.6mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 0.7mm;
      font-size: 7pt;
      color: #6B4C35;
      line-height: 1.25;
    }
    .closing-strip-promises strong {
      color: #0F3D3E;
    }
    .closing-strip-venue {
      background: #0F3D3E;
      color: #FAF5EF;
      border-radius: 2.2mm;
      padding: 1.8mm 2.8mm;
      display: flex;
      align-items: center;
      gap: 2.5mm;
    }
    .closing-seal {
      width: 10mm;
      height: 10mm;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .closing-venue-copy strong {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 9.2pt;
      display: block;
      margin-bottom: 0.4mm;
    }
    .closing-venue-copy div {
      font-size: 6.8pt;
      line-height: 1.28;
      color: #F5E6C8;
    }
    /* Footer */
    .sheet-footer {
      margin-top: auto;
      padding-top: 1.4mm;
      border-top: 0.7pt solid #E8D4A8;
      display: flex;
      justify-content: space-between;
      font-size: 7pt;
      font-weight: 600;
      color: #6B4C35;
    }
  </style>
</head>
<body>
${sheetsHtml}
</body>
</html>`;

  fs.writeFileSync(TEMP_HTML, fullHtml, 'utf8');
  const browserExe = findChromeOrEdgeExecutable();
  const tempUrl = pathToFileURL(TEMP_HTML).href;

  try {
    execFileSync(
      browserExe,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--run-all-compositor-stages-before-draw',
        '--virtual-time-budget=8000',
        '--no-pdf-header-footer',
        `--print-to-pdf=${OUTPUT_PDF}`,
        tempUrl,
      ],
      { stdio: 'inherit' }
    );
  } finally {
    if (fs.existsSync(TEMP_HTML)) {
      fs.unlinkSync(TEMP_HTML);
    }
  }

  const stats = fs.statSync(OUTPUT_PDF);
  console.log(
    `Generated ${OUTPUT_PDF} (${stats.size} bytes) with ${placedCategories.size} categories and ${renderedCount} menu items.`
  );
}

main();
