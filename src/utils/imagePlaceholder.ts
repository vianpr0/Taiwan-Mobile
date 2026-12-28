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
    '<rect x="28" y="28" width="64" height="44" rx="4" fill="#d8dde3"/>',
    '<circle cx="44" cy="44" r="6" fill="#9ca3af"/>',
    '<path d="M32 68l16-16 12 12 10-10 18 14z" fill="#9ca3af"/>',
    `<text x="60" y="96" font-size="13" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle" fill="#6b7280">${safeLabel}</text>`,
    '</svg>',
  ].join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
