// Generates the demo images referenced by the seed data.
// Run from the client/ directory: node scripts/generate-demo-images.mjs
//
// The seed (`server/src/scripts/seed.ts`) requires these files to exist under
// client/public/demo/v2 before it can create categories/listings, and the API
// stores the public paths (e.g. `/demo/v2/listings/iphone-13.png`) as image URLs.
//
// Each file is fetched from Unsplash's public search API using a keyword
// matching the item (e.g. "macbook" for `listings/macbook-air.png`). If the
// download fails, a generated placeholder PNG is written instead.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(scriptDir, '../public', 'demo', 'v2');

const DEMO_FILES = [
  { relativePath: 'categories/electronics.png', keyword: 'laptop' },
  { relativePath: 'categories/fashion.png', keyword: 'fashion' },
  { relativePath: 'categories/home-living.png', keyword: 'home decor' },
  { relativePath: 'categories/books-hobbies.png', keyword: 'books' },
  { relativePath: 'categories/sports-outdoors.png', keyword: 'sports' },
  { relativePath: 'categories/books.png', keyword: 'books', photoId: 'LUGuCtvlk1Q' },
  { relativePath: 'categories/vehicles.png', keyword: 'scooter', photoId: 'EDY1KzDP0a4' },
  // Pinned photo IDs keep these recognisable (generic "iphone"/"macbook"
  // searches can surface unrelated premium artwork).
  { relativePath: 'listings/iphone-13.png', keyword: 'iphone 13', photoId: '9e9PD9blAto' },
  { relativePath: 'listings/macbook-air.png', keyword: 'macbook air', photoId: 'Hin-rzhOdWs' },
  { relativePath: 'listings/sony-headphones.png', keyword: 'headphones' },
  { relativePath: 'listings/leather-jacket.png', keyword: 'leather jacket' },
  { relativePath: 'listings/jamdani-saree.png', keyword: 'saree' },
  { relativePath: 'listings/study-desk.png', keyword: 'desk' },
  { relativePath: 'listings/table-lamp.png', keyword: 'lamp' },
  { relativePath: 'listings/road-bike.png', keyword: 'bicycle' },
  { relativePath: 'listings/acoustic-guitar.png', keyword: 'guitar' },
  { relativePath: 'listings/kindle-paperwhite.png', keyword: 'kindle', photoId: 'GLZtEFMNoo8' },
  { relativePath: 'listings/ps5-console.png', keyword: 'playstation 5' },
  { relativePath: 'listings/canon-dslr.png', keyword: 'dslr camera' },
  { relativePath: 'listings/coffee-table.png', keyword: 'coffee table' },
  { relativePath: 'listings/textbook-set.png', keyword: 'textbooks' },
  { relativePath: 'listings/camping-tent.png', keyword: 'camping tent' },
  { relativePath: 'listings/winter-coat.png', keyword: 'winter coat' },
];

// ---------------------------------------------------------------------------
// Minimal PNG encoder (RGBA, 8-bit) so the placeholder fallback has no deps.
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(data.length, 0);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type: none
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Tiny deterministic drawing helpers (placeholder fallback).
// ---------------------------------------------------------------------------

function hashString(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h >= 0 && h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function round(value) {
  return Math.round(value);
}

/** Interpolate between two channel values. */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Blend `src` over `dst` with the given alpha. */
function blend(dst, src, alpha) {
  const inv = 1 - alpha;
  return round((src * alpha + dst * inv) / 255);
}

function renderDemoImage(name, width, height) {
  const hash = hashString(name);
  const hue = (hash % 360 + 360) % 360;
  const top = hslToRgb((hue + 30) % 360, 0.4, 0.9);
  const bottom = hslToRgb((hue + 180) % 360, 0.45, 0.7);

  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const t = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x += 1) {
      const o = (y * width + x) * 4;
      rgba[o] = round(lerp(top[0], bottom[0], t));
      rgba[o + 1] = round(lerp(top[1], bottom[1], t));
      rgba[o + 2] = round(lerp(top[2], bottom[2], t));
      rgba[o + 3] = 255;
    }
  }

  for (let i = 0; i < 6; i += 1) {
    const shift = (i * 5) % 24;
    const cx = (hash >>> shift) % width;
    const cy = (hash >>> (shift + 8)) % height;
    const radius = 40 + ((hash >>> (shift + 16)) % 120);
    const alpha = 0.12 + ((hash >>> (shift + 20)) % 10) / 40;

    const x0 = Math.max(0, cx - radius);
    const x1 = Math.min(width - 1, cx + radius);
    const y0 = Math.max(0, cy - radius);
    const y1 = Math.min(height - 1, cy + radius);
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= radius * radius) {
          const o = (y * width + x) * 4;
          rgba[o] = blend(rgba[o], 255, alpha);
          rgba[o + 1] = blend(rgba[o + 1], 255, alpha);
          rgba[o + 2] = blend(rgba[o + 2], 255, alpha);
          rgba[o + 3] = 255;
        }
      }
    }
  }

  return rgba;
}

function writePlaceholder(relativePath, width, height) {
  const fileName = path.basename(relativePath, path.extname(relativePath));
  const rgba = renderDemoImage(fileName, width, height);
  mkdirSync(path.dirname(path.join(demoDir, relativePath)), { recursive: true });
  writeFileSync(path.join(demoDir, relativePath), encodePng(width, height, rgba));
}

// ---------------------------------------------------------------------------
// Unsplash download.
// ---------------------------------------------------------------------------

async function fetchUnsplashImage(keyword, photoId) {
  let result;
  if (photoId) {
    const photoResponse = await fetch(`https://unsplash.com/napi/photos/${encodeURIComponent(photoId)}`);
    if (!photoResponse.ok) {
      throw new Error(`Unsplash photo lookup failed (${photoResponse.status}) for "${photoId}"`);
    }
    result = await photoResponse.json();
  } else {
    const query = encodeURIComponent(keyword);
    const searchResponse = await fetch(`https://unsplash.com/napi/search/photos?query=${query}&per_page=10`);
    if (!searchResponse.ok) {
      throw new Error(`Unsplash search failed (${searchResponse.status}) for "${keyword}"`);
    }
    const searchJson = await searchResponse.json();
    const candidates = (searchJson?.results ?? []).filter((item) => item?.premium !== true);
    result = candidates[0];
  }
  if (!result || !result.urls) {
    throw new Error(`No Unsplash result for "${keyword}"`);
  }
  const url = result.urls.small ?? result.urls.regular;
  if (!url) {
    throw new Error(`No download URL for "${keyword}"`);
  }
  // Ask the CDN for PNG so the saved files match their .png paths.
  const separator = url.includes('?') ? '&' : '?';
  const pngUrl = `${url}${separator}fm=png`;
  const imageResponse = await fetch(pngUrl);
  if (!imageResponse.ok) {
    throw new Error(`Unsplash download failed (${imageResponse.status}) for "${keyword}"`);
  }
  return Buffer.from(await imageResponse.arrayBuffer());
}

async function fetchDemoFile(relativePath, keyword, photoId) {
  try {
    const bytes = await fetchUnsplashImage(keyword, photoId);
    mkdirSync(path.dirname(path.join(demoDir, relativePath)), { recursive: true });
    writeFileSync(path.join(demoDir, relativePath), bytes);
    return 'fetched';
  } catch (error) {
    console.warn(`Falling back to placeholder for ${relativePath}: ${error.message}`);
    writePlaceholder(relativePath, 640, 480);
    return 'placeholder';
  }
}

// ---------------------------------------------------------------------------
// Entry point.
// ---------------------------------------------------------------------------

async function main() {
  // Optional CLI filters: only regenerate files whose path includes an argument.
  const filters = process.argv.slice(2);
  const selected = filters.length
    ? DEMO_FILES.filter(({ relativePath }) => filters.some((filter) => relativePath.includes(filter)))
    : DEMO_FILES;
  for (const { relativePath, keyword, photoId } of selected) {
    const outcome = await fetchDemoFile(relativePath, keyword, photoId);
    console.log(`${outcome === 'fetched' ? 'downloaded' : 'placeholder'}: ${relativePath}`);
  }
  console.log('Demo images written under client/public/demo');
}

main();
