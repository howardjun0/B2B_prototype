export function toImageFiles(fileList) {
  return Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
}

export function makeThumb(letter, bgColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">
      <rect width="80" height="80" rx="10" ry="10" fill="${bgColor}"/>
      <text x="40" y="46" text-anchor="middle" font-size="28" fill="#ffffff" font-family="Arial" font-weight="700">${letter}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}