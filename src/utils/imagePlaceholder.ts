import type { Product } from '../types/shop';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createProductPlaceholderDataUri(label = '圖片'): string {
  const safeLabel = escapeXml(label.trim() || '圖片');
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">',
    '<rect width="120" height="120" rx="8" fill="#eef0f3"/>',
    '<rect x="28" y="24" width="64" height="46" rx="6" fill="#d8dde3"/>',
    '<circle cx="44" cy="40" r="6" fill="#9ca3af"/>',
    '<path d="M32 64l16-16 12 12 10-10 18 14z" fill="#9ca3af"/>',
    `<text x="60" y="94" font-size="13" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle" fill="#6b7280">${safeLabel}</text>`,
    '</svg>',
  ].join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

interface ArtworkPalette {
  bg: string;
  accent: string;
  motif: string;
}

const PRODUCT_ARTWORK: Record<string, ArtworkPalette> = {
  'earphones.jpg': {
    bg: '#e0f2fe',
    accent: '#0284c7',
    motif:
      '<path d="M62 82a38 38 0 0 1 76 0" fill="none" stroke="#0284c7" stroke-width="10" stroke-linecap="round"/><rect x="50" y="76" width="22" height="36" rx="10" fill="#0369a1"/><rect x="128" y="76" width="22" height="36" rx="10" fill="#0369a1"/>',
  },
  'smartwatch.jpg': {
    bg: '#fce7f3',
    accent: '#db2777',
    motif:
      '<rect x="82" y="28" width="36" height="22" rx="6" fill="#9d174d"/><rect x="82" y="110" width="36" height="22" rx="6" fill="#9d174d"/><rect x="68" y="46" width="64" height="68" rx="16" fill="#be185d"/><rect x="76" y="54" width="48" height="52" rx="11" fill="#1e293b"/><path d="M100 66v15l10 8" fill="none" stroke="#f9a8d4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  'powerbank.jpg': {
    bg: '#dcfce7',
    accent: '#16a34a',
    motif:
      '<rect x="66" y="34" width="68" height="92" rx="12" fill="#15803d"/><rect x="84" y="26" width="32" height="12" rx="4" fill="#166534"/><path d="M104 54l-14 28h14l-6 26 18-32h-14z" fill="#fef08a"/>',
  },
  'mouse.jpg': {
    bg: '#ede9fe',
    accent: '#7c3aed',
    motif:
      '<rect x="70" y="32" width="60" height="96" rx="30" fill="#6d28d9"/><line x1="100" y1="32" x2="100" y2="72" stroke="#ede9fe" stroke-width="3"/><rect x="95" y="48" width="10" height="18" rx="5" fill="#c4b5fd"/>',
  },
  'keyboard.jpg': {
    bg: '#fef3c7',
    accent: '#d97706',
    motif:
      '<rect x="34" y="50" width="132" height="62" rx="10" fill="#b45309"/><rect x="46" y="62" width="16" height="14" rx="3" fill="#fef3c7"/><rect x="68" y="62" width="16" height="14" rx="3" fill="#fef3c7"/><rect x="90" y="62" width="16" height="14" rx="3" fill="#fef3c7"/><rect x="112" y="62" width="16" height="14" rx="3" fill="#fef3c7"/><rect x="134" y="62" width="20" height="14" rx="3" fill="#fde68a"/><rect x="46" y="84" width="26" height="14" rx="3" fill="#fef3c7"/><rect x="78" y="84" width="46" height="14" rx="3" fill="#fde68a"/><rect x="130" y="84" width="24" height="14" rx="3" fill="#fef3c7"/>',
  },
  'webcam.jpg': {
    bg: '#e0e7ff',
    accent: '#4f46e5',
    motif:
      '<rect x="58" y="44" width="84" height="54" rx="14" fill="#4338ca"/><circle cx="100" cy="71" r="18" fill="#1e1b4b"/><circle cx="100" cy="71" r="10" fill="#818cf8"/><circle cx="95" cy="66" r="3" fill="#e0e7ff"/><rect x="86" y="98" width="28" height="12" rx="3" fill="#312e81"/><rect x="68" y="110" width="64" height="10" rx="5" fill="#4338ca"/>',
  },
  'usb.jpg': {
    bg: '#ffedd5',
    accent: '#ea580c',
    motif:
      '<rect x="80" y="30" width="40" height="32" rx="4" fill="#cbd5e1"/><rect x="88" y="38" width="8" height="10" rx="1" fill="#475569"/><rect x="104" y="38" width="8" height="10" rx="1" fill="#475569"/><rect x="74" y="58" width="52" height="70" rx="10" fill="#c2410c"/><rect x="88" y="76" width="24" height="24" rx="4" fill="#fed7aa"/>',
  },
  'speaker.jpg': {
    bg: '#ccfbf1',
    accent: '#0d9488',
    motif:
      '<rect x="58" y="30" width="84" height="100" rx="14" fill="#0f766e"/><circle cx="100" cy="56" r="12" fill="#134e4a"/><circle cx="100" cy="56" r="5" fill="#5eead4"/><circle cx="100" cy="96" r="22" fill="#134e4a"/><circle cx="100" cy="96" r="10" fill="#2dd4bf"/>',
  },
};

const EXTERNAL_IMAGE_PATTERN = /^(https?:\/\/|\/|data:image\/)/i;

export function resolveProductImage(product: Product): string {
  if (EXTERNAL_IMAGE_PATTERN.test(product.image)) {
    return product.image;
  }

  const artwork = PRODUCT_ARTWORK[product.image];
  if (!artwork) {
    return createProductPlaceholderDataUri(product.name);
  }

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160">',
    `<rect width="200" height="160" fill="${artwork.bg}"/>`,
    `<circle cx="100" cy="80" r="64" fill="#ffffff" fill-opacity="0.45"/>`,
    artwork.motif,
    '</svg>',
  ].join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
