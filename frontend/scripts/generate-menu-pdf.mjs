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
        ${item.desc ? `<p class="item-desc">${escapeHtml(item.desc)}</p>` : ''}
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
      subtitle: 'Espresso Bar, Lattes, Ceremonial Matcha & Hot Teas',
      left: ['Classic Hot', 'Hot Tea'],
      right: ['Lattes', 'Matcha (Special)'],
      cover: true,
    },
    {
      subtitle: 'Chilled Brews, Iced Teas, Mojitos & Creamery Shakes',
      left: ['Classic Cold', 'Iced Tea'],
      right: ['Mojitos', 'Milk Shakes'],
    },
    {
      subtitle: 'Handcrafted Pizzas, Burgers & Baked Garlic Bread',
      left: ['Pizza'],
      right: ['Burgers', 'Garlic Bread'],
    },
    {
      subtitle: 'Grilled Sandwiches, Rolls, Crispy Fries & Momos',
      left: ['Sandwiches', 'Momos'],
      right: ['Rolls', 'Fries'],
    },
    {
      subtitle: 'Signature Maggi, Curated Combos & Venue Information',
      left: ['Maggi', 'Combos'],
      right: [],
      closing: true,
    },
  ];

  // Cross-check every single category and item against menuData.js before HTML generation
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

  const totalMenuCount = menuCategories.reduce((sum, cat) => sum + menuData[cat].length, 0);
  if (placedCategories.size !== menuCategories.length || renderedCount !== totalMenuCount) {
    throw new Error(
      `PDF verification mismatch: placed ${placedCategories.size}/${menuCategories.length} categories, ${renderedCount}/${totalMenuCount} items`
    );
  }

  const closingPanelHtml = `
  <section class="closing-panel">
    <div class="closing-promises">
      <div class="closing-section-kicker">OUR HOSPITALITY PROMISE</div>
      <div class="promise-items">
        <div><strong>Prepared Fresh After Order</strong><span>Cooked to order; no pre-cooked noodles or stale bases.</span></div>
        <div><strong>Jain Preparation Available</strong><span>No-onion, no-garlic preparation available upon request.</span></div>
        <div><strong>Custom Add-ons &amp; Heat</strong><span>Extra cheese or spice adjustments gladly accommodated.</span></div>
      </div>
    </div>

    <div class="closing-birthday">
      <div class="closing-section-kicker closing-kicker--burgundy">CELEBRATE AT THE MORAS CAFE</div>
      <h3>Host Birthday Celebrations · ₹199 Setup Package</h3>
      <p>Includes illuminated &ldquo;Happy Birthday&rdquo; neon booth with warm ambient lights, table decor, plates, and cake knife (₹59 booking advance · ₹140 payable at café). Bring Your Own Cake (BYOC).</p>
    </div>

    <div class="closing-venue">
      <img src="${badgeLogo}" alt="The Moras Cafe Seal" class="closing-seal" />
      <div class="closing-venue-copy">
        <strong>${escapeHtml(CAFE_INFO.brandName)}</strong>
        <div>${escapeHtml(CAFE_INFO.fullAddress)}</div>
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
            <div class="sheet-col">
              ${rightHtml}
              ${page.closing ? closingPanelHtml : ''}
            </div>
          </div>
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
      padding: 8mm;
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
      padding: 6.5mm 7mm 5.5mm;
      display: flex;
      flex-direction: column;
      background: #FAF5EF;
    }
    /* Cover Masthead */
    .cover-masthead {
      border-bottom: 1.5pt solid #0F3D3E;
      padding-bottom: 3.8mm;
      margin-bottom: 4.2mm;
    }
    .cover-top-strip {
      display: flex;
      justify-content: space-between;
      font-size: 6.4pt;
      font-weight: 800;
      letter-spacing: 1.2pt;
      color: #8B0000;
      border-bottom: 0.6pt solid #E8D4A8;
      padding-bottom: 1.8mm;
      margin-bottom: 3mm;
    }
    .cover-brand-row {
      display: flex;
      align-items: center;
      gap: 6mm;
    }
    .cover-logo {
      height: 15.5mm;
      width: auto;
      display: block;
      object-fit: contain;
    }
    .cover-title-meta {
      flex: 1;
      border-left: 0.8pt solid #E8D4A8;
      padding-left: 5mm;
    }
    .cover-kicker {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 1.5pt;
      color: #8B0000;
      margin-bottom: 1mm;
    }
    .cover-heading {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13pt;
      font-weight: 700;
      color: #0F3D3E;
      margin: 0;
      line-height: 1.18;
    }
    .cover-subline {
      margin: 1.2mm 0 0;
      font-size: 7.4pt;
      font-weight: 600;
      color: #6B4C35;
    }
    /* Running Header Pages 2-4 */
    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1.2pt solid #0F3D3E;
      padding-bottom: 2.2mm;
      margin-bottom: 4.2mm;
    }
    .rh-brand {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 10.5pt;
      font-weight: 800;
      color: #0F3D3E;
      letter-spacing: 0.5pt;
    }
    .rh-sub {
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.8pt;
      text-transform: uppercase;
      color: #8B0000;
    }
    /* Two-column layout */
    .sheet-columns {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6.5mm;
      align-items: start;
    }
    .sheet-col {
      display: flex;
      flex-direction: column;
      gap: 4mm;
    }
    .category-block {
      break-inside: avoid;
      background: #FFFFFF;
      border: 0.7pt solid #E8D4A8;
      border-radius: 3mm;
      padding: 3.2mm 3.8mm;
    }
    .category-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1pt solid #0F3D3E;
      padding-bottom: 1.4mm;
      margin-bottom: 2mm;
    }
    .category-head h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 10.5pt;
      font-weight: 800;
      color: #0F3D3E;
      margin: 0;
    }
    .size-legend {
      font-size: 6.2pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.6pt;
      color: #6B4C35;
    }
    .category-list {
      display: flex;
      flex-direction: column;
      gap: 1.7mm;
    }
    .menu-row {
      padding-bottom: 1.5mm;
      border-bottom: 0.4pt dashed rgba(232, 212, 168, 0.9);
    }
    .menu-row:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }
    .menu-row-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 2.5mm;
    }
    .menu-row-title-wrap {
      display: flex;
      align-items: center;
      gap: 1.4mm;
      flex-wrap: wrap;
      min-width: 0;
    }
    .veg-square {
      width: 6.2pt;
      height: 6.2pt;
      border: 0.75pt solid #15803d;
      border-radius: 1pt;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .veg-square span {
      width: 3pt;
      height: 3pt;
      border-radius: 50%;
      background: #15803d;
    }
    .item-name {
      font-size: 7.9pt;
      font-weight: 700;
      color: #0F3D3E;
      line-height: 1.25;
    }
    .item-tag {
      font-size: 5.4pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4pt;
      background: #FAF5EF;
      color: #8B0000;
      border: 0.5pt solid #E8D4A8;
      border-radius: 999px;
      padding: 0.4mm 1.5mm;
    }
    .item-price-col {
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      text-align: right;
    }
    .price-single {
      font-size: 8.1pt;
      font-weight: 800;
      color: #8B0000;
    }
    .price-multi {
      display: inline-flex;
      gap: 1.8mm;
      font-size: 6.9pt;
      font-weight: 700;
      color: #8B0000;
    }
    .price-multi b {
      color: #6B4C35;
      font-weight: 700;
    }
    .item-desc {
      margin: 0.5mm 0 0 8pt;
      font-size: 6.5pt;
      line-height: 1.32;
      color: #6B4C35;
    }
    /* Closing Info Panel on Page 4 Right Col */
    .closing-panel {
      display: flex;
      flex-direction: column;
      gap: 3.4mm;
    }
    .closing-promises,
    .closing-birthday {
      background: #FFFFFF;
      border: 0.7pt solid #E8D4A8;
      border-left: 2.5pt solid #0F3D3E;
      border-radius: 3mm;
      padding: 3.4mm 4mm;
    }
    .closing-birthday {
      border-left-color: #8B0000;
    }
    .closing-section-kicker {
      font-size: 6.3pt;
      font-weight: 800;
      letter-spacing: 1pt;
      color: #0F3D3E;
      margin-bottom: 1.6mm;
    }
    .closing-kicker--burgundy {
      color: #8B0000;
    }
    .promise-items {
      display: flex;
      flex-direction: column;
      gap: 1.8mm;
    }
    .promise-items strong {
      display: block;
      font-size: 7.6pt;
      color: #0F3D3E;
    }
    .promise-items span {
      display: block;
      font-size: 6.7pt;
      color: #6B4C35;
      line-height: 1.35;
    }
    .closing-birthday h3 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 9.6pt;
      color: #0F3D3E;
      margin: 0 0 1.2mm;
    }
    .closing-birthday p {
      margin: 0;
      font-size: 6.9pt;
      line-height: 1.4;
      color: #6B4C35;
    }
    .closing-venue {
      background: #0F3D3E;
      color: #FAF5EF;
      border-radius: 3mm;
      padding: 3.8mm 4.2mm;
      display: flex;
      align-items: center;
      gap: 3.5mm;
    }
    .closing-seal {
      width: 14mm;
      height: 14mm;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .closing-venue-copy strong {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 9.5pt;
      display: block;
      margin-bottom: 0.8mm;
    }
    .closing-venue-copy div {
      font-size: 6.6pt;
      line-height: 1.4;
      color: #F5E6C8;
    }
    /* Footer */
    .sheet-footer {
      margin-top: auto;
      padding-top: 2mm;
      border-top: 0.7pt solid #E8D4A8;
      display: flex;
      justify-content: space-between;
      font-size: 6.5pt;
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
