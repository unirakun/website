// Builds the brand pack in public/brand/, served at unirakun.fr/brand/…:
// - raccoon.{svg,png,webp}: the raccoon head alone, in ink;
// - raccoon-white.{svg,png,webp}: the same in white, for dark backgrounds;
// - raccoon-avatar.{png,webp}: the head on a paper square, for profile
//   pictures (it stays whole when cropped to a circle);
// - unirakun.{svg,png,webp}: the "uni rakun" wordmark with its raccoon, in ink;
// - unirakun-white.{svg,png,webp}: the same in white;
// - unirakun-google-workspace.png: the wordmark at Google Workspace's logo
//   limits (PNG, at most 320x132 and 30 kB);
// - team/<member>.{png,webp}: each member's profile picture, with a raccoon
//   badge at the bottom right.
// The head comes from public/favicon.svg, the wordmark from the hero of
// dist/index.html, the photos from src/images/. Run after a build and
// scripts/favicon.mjs:
// node scripts/brand.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises"
import sharp from "sharp"

// The ink of the light theme (--fg in src/styles/global.css) and the paper
// of the icons (scripts/favicon.mjs).
const INK = "#1f1c18"
const WHITE = "#ffffff"
const PAPER = "#efede8"

const out = new URL("../public/brand/", import.meta.url)
await mkdir(out, { recursive: true })
const write = (name, data) => writeFile(new URL(name, out), data)

// The head: the clipped paths of the favicon, on the head crop of
// src/components/Raccoon.astro instead of the favicon's square.
const favicon = (
  await readFile(new URL("../public/favicon.svg", import.meta.url))
).toString()
const headBody = favicon.match(/<clipPath[\s\S]*<\/g>/)?.[0]
if (!headBody) throw new Error("brand: no raccoon head in public/favicon.svg")
const head = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="763 39 602 503" fill="${color}">` +
  `<title>uni rakun</title>${headBody.replaceAll("currentColor", color)}</svg>`

// The wordmark: the hero drawing, without the site's classes and the empty
// paths (a lone "M x,y") left over from the original illustration.
const html = (
  await readFile(new URL("../dist/index.html", import.meta.url))
).toString()
const hero = html.match(
  /<svg[^>]*class="raccoon hero-raccoon[\s\S]*?<\/svg>/
)?.[0]
if (!hero) throw new Error("brand: no wordmark in dist/index.html")
let wordmarkBody = hero
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>$/, "")
  .replace(/<path[^>]*\sd="\s*M[\d.,-]+\s*"[^>]*>(<\/path>)?/g, "")
  .replace(/\sclass="[^"]*"/g, "")
  .replace(/\s+/g, " ")
while (/<g>\s*<\/g>/.test(wordmarkBody))
  wordmarkBody = wordmarkBody.replace(/<g>\s*<\/g>/g, "")

// Crop the wordmark's canvas to the drawing, with the head's 8 unit margin:
// render it padded (in case it spills out of its viewBox) at 4 pixels per
// unit, and measure what trimming leaves.
const SCALE = 4
const PAD = 100
const MARGIN = 8
const padded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${1357.3 + 2 * PAD} ${1170.6 + 2 * PAD}">${wordmarkBody.replaceAll("currentColor", INK)}</svg>`
const { info } = await sharp(Buffer.from(padded), { density: 72 * SCALE })
  .trim()
  .toBuffer({ resolveWithObject: true })
const box = {
  x: Math.floor(-PAD - (info.trimOffsetLeft ?? 0) / SCALE) - MARGIN,
  y: Math.floor(-PAD - (info.trimOffsetTop ?? 0) / SCALE) - MARGIN,
  w: Math.ceil(info.width / SCALE) + 2 * MARGIN + 1,
  h: Math.ceil(info.height / SCALE) + 2 * MARGIN + 1,
}
const wordmark = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" fill="${color}">` +
  `<title>uni rakun</title>${wordmarkBody.replaceAll("currentColor", color)}</svg>`

// An SVG drawn at the given width, rendered large then scaled down for clean
// edges.
const raster = (svg, width) =>
  sharp(Buffer.from(svg), { density: 600 }).resize({ width })
const png = (image) =>
  image.png({ compressionLevel: 9, palette: true }).toBuffer()
const webp = (image) => image.webp({ lossless: true }).toBuffer()

const files = {}
for (const [name, svg, width] of [
  ["raccoon", head(INK), 1024],
  ["raccoon-white", head(WHITE), 1024],
  ["unirakun", wordmark(INK), 1200],
  ["unirakun-white", wordmark(WHITE), 1200],
]) {
  files[`${name}.svg`] = svg
  files[`${name}.png`] = await png(raster(svg, width))
  files[`${name}.webp`] = await webp(raster(svg, width))
}

// The avatar: the head two thirds wide, centred on paper.
const AVATAR = 1024
const headPng = await raster(head(INK), Math.round(AVATAR * 0.66))
  .png()
  .toBuffer()
const { width: hw = 0, height: hh = 0 } = await sharp(headPng).metadata()
const avatar = () =>
  sharp({
    create: { width: AVATAR, height: AVATAR, channels: 3, background: PAPER },
  }).composite([
    {
      input: headPng,
      left: Math.round((AVATAR - hw) / 2),
      top: Math.round((AVATAR - hh) / 2),
    },
  ])
files["raccoon-avatar.png"] = await avatar()
  .png({ compressionLevel: 9 })
  .toBuffer()
files["raccoon-avatar.webp"] = await avatar().webp({ quality: 90 }).toBuffer()

// Google Workspace: as tall as it allows, transparent, in ink.
const workspace = await png(
  sharp(Buffer.from(wordmark(INK)), { density: 600 }).resize({
    width: 320,
    height: 132,
    fit: "inside",
  })
)
if (workspace.length > 30 * 1024)
  throw new Error("brand: the Google Workspace logo is over 30 kB")
files["unirakun-google-workspace.png"] = workspace

// The team's profile pictures: each cut-out photo on the background of the
// site's team cards, with the raccoon in a round badge at the bottom right,
// like a status badge. Google and most apps crop profile pictures
// to a circle, so the badge sits just inside it, notched out of the photo,
// and hugs the raccoon to stay small.
const RAISED = "#e6e3dc"
const SURFACE = "#faf9f6"
const PHOTO = 512
const BADGE = 0.12 * PHOTO
const NOTCH = 0.018 * PHOTO
const OUTLINE = 0.006 * PHOTO
// Which corner: x 1 is right, y -1 is top and 1 bottom.
const CORNER = { x: 1, y: 1 }
const reach = (PHOTO / 2 - BADGE - NOTCH - 2) / Math.SQRT2
const centre = {
  x: PHOTO / 2 + CORNER.x * reach,
  y: PHOTO / 2 + CORNER.y * reach,
}
const badgeHead = { w: 0.195 * PHOTO, h: (0.195 * PHOTO * 503) / 602 }
const badge = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${PHOTO}" height="${PHOTO}">` +
    `<circle cx="${centre.x}" cy="${centre.y}" r="${BADGE + NOTCH}" fill="${RAISED}"/>` +
    `<circle cx="${centre.x}" cy="${centre.y}" r="${BADGE - OUTLINE / 2}" fill="${SURFACE}" stroke="${INK}" stroke-width="${OUTLINE}"/>` +
    `<svg x="${centre.x - badgeHead.w / 2}" y="${centre.y - badgeHead.h / 2 + 0.03 * BADGE}" width="${badgeHead.w}" height="${badgeHead.h}" viewBox="763 39 602 503" fill="${INK}">${headBody.replaceAll("currentColor", INK)}</svg>` +
    `</svg>`
)
for (const member of ["guillaume-crespel", "fabien-juif"]) {
  // The photo a little smaller than the frame, standing on its bottom edge,
  // to leave room above the hair once cropped to a circle.
  const size = Math.round(PHOTO * 0.9)
  const photo = await sharp(
    new URL(`../src/images/${member}.png`, import.meta.url).pathname
  )
    .resize(size, size)
    .png()
    .toBuffer()
  const picture = await sharp({
    create: { width: PHOTO, height: PHOTO, channels: 3, background: RAISED },
  })
    .composite([
      { input: photo, left: Math.round((PHOTO - size) / 2), top: PHOTO - size },
      { input: badge },
    ])
    .png()
    .toBuffer()
  files[`team/${member}.png`] = await sharp(picture)
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer()
  files[`team/${member}.webp`] = await sharp(picture)
    .webp({ quality: 90 })
    .toBuffer()
}

await mkdir(new URL("team/", out), { recursive: true })
for (const [name, data] of Object.entries(files)) await write(name, data)
for (const [name, data] of Object.entries(files))
  console.log(`brand: ${name} ${(data.length / 1024).toFixed(1)} kB`)
