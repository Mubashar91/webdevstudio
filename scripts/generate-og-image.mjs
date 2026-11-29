/**
 * Render the share preview and raster icons from the site's SVG mark.
 * Run npm run og after editing the preview or favicon.svg.
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const font = "Segoe UI, Inter, Helvetica Neue, Arial, sans-serif";
const previewSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b0e16"/>
  <g font-family="${font}">
    <text x="154" y="115" font-size="32" font-weight="700" fill="#ffffff">WebDevStudio</text>
    <text x="72" y="285" font-size="74" font-weight="800" letter-spacing="-3" fill="#ffffff">Websites &amp; web apps</text>
    <text x="72" y="371" font-size="74" font-weight="800" letter-spacing="-3" fill="#8ad0c0">built with you.</text>
    <text x="72" y="452" font-size="28" fill="#cbd5e1">Business websites, customer portals and custom apps.</text>
    <path d="M72 505 H1128" stroke="#334155"/>
    <text x="72" y="563" font-size="24" fill="#cbd5e1">Muhammad Mubashar Shahzad</text>
    <text x="1128" y="563" font-size="24" text-anchor="end" fill="#8ad0c0">webdevstudio.me</text>
  </g>
</svg>`;

function pngIconToIco(png, size) {
  // A single 32-bit PNG directory entry in an ICO container.
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // Icon file type
  header.writeUInt16LE(1, 4); // Image count
  header[6] = size;
  header[7] = size;
  header.writeUInt16LE(1, 10); // Color planes
  header.writeUInt16LE(32, 12); // Bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18); // Image offset
  return Buffer.concat([header, png]);
}

const mark = await readFile(join(publicDir, "favicon.svg"));
const renderMark = (size) =>
  sharp(mark, { density: 1152 }).resize(size, size).png().toBuffer();

const [logo, touch, favicon, previewMark] = await Promise.all(
  [512, 180, 48, 60].map(renderMark)
);
const preview = await sharp(Buffer.from(previewSvg))
  .composite([{ input: previewMark, left: 72, top: 72 }])
  .png()
  .toBuffer();

const assets = [
  ["og-image.png", preview],
  ["logo-512.png", logo],
  ["favicon-512.png", logo],
  ["apple-touch-icon.png", touch],
  ["favicon.ico", pngIconToIco(favicon, 48)],
];
await Promise.all(assets.map(async ([filename, data]) => {
  await writeFile(join(publicDir, filename), data);
  console.log(`Updated public/${filename}`);
}));
