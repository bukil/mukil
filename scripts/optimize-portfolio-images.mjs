// Usage: node scripts/optimize-portfolio-images.mjs /path/to/@jsquash/jxl [--footer | --kodeboard]
// Uses the offline encoder only at asset-generation time.
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const packageDirectory = process.argv[2]
if (!packageDirectory)
  throw new Error(
    'Provide the directory of the installed @jsquash/jxl encoder.'
  )
const encoderPath = path.resolve(packageDirectory)
const { default: encode, init } = await import(
  pathToFileURL(path.join(encoderPath, 'encode.js'))
)
await init(
  await WebAssembly.compile(
    await fs.readFile(path.join(encoderPath, 'codec/enc/jxl_enc.wasm'))
  )
)

const footerSources = new Set(['Footer_NG.png', 'cloud1.png', 'cloud2.png'])
const footerOnly = process.argv[3] === '--footer'
const kodeboardOnly = process.argv[3] === '--kodeboard'
const kodeboardSource = 'images/works/kodeboard.png'
const raster = /\.(?:png|jpe?g|webp)$/i
const folders = [
  'images/home',
  'images/c2c',
  'images/daksha',
  'images/usbee',
  'images/apple-project',
  'hfid',
  'DESIGN SYSTEM',
  'gpt'
]
const sources = [
  'images/works/c2cf.png',
  'images/works/Space.jpg',
  'images/works/aih.png',
  'images/chatgpt-base.jpg',
  'images/Apple-Logo.png',
  'images/daksha/environment/earth.jpg',
  'models/daksha-poster.webp',
  'mukil/NG0.jpeg',
  'mukil/NG1.jpeg',
  'mukil/NG2.jpeg',
  'mukil/NG3.jpeg',
  ...footerSources
]
for (const folder of footerOnly || kodeboardOnly ? [] : folders) {
  const names = await fs.readdir(path.join('public', folder))
  for (const name of names) {
    if (
      raster.test(name) ||
      (['hfid', 'DESIGN SYSTEM', 'gpt'].includes(folder) &&
        name.endsWith('.svg'))
    )
      sources.push(path.join(folder, name))
  }
}

const destination = 'public/images/optimized'
await fs.mkdir(destination, { recursive: true })
const manifestPath = 'lib/portfolio-image-assets.mjs'
const manifest = footerOnly || kodeboardOnly
  ? { ...(await import('../lib/portfolio-image-assets.mjs')).portfolioImages }
  : {}
const store = async (data, ext) => {
  const name =
    createHash('sha256').update(data).digest('hex').slice(0, 16) + '.' + ext
  await fs.writeFile(path.join(destination, name), data)
  return '/images/optimized/' + name
}

let originalBytes = 0
let jxlBytes = 0
let fallbackBytes = 0

// Keep the native width of the long artwork and decode it a section at a time.
if (!footerOnly) {
  const file = path.join('public', kodeboardSource)
  originalBytes += (await fs.stat(file)).size
  const image = sharp(file)
  const { width, height } = await image.metadata()
  const assetKey = '/' + kodeboardSource
  delete manifest[assetKey]
  for (const key of Object.keys(manifest))
    if (key.startsWith(assetKey + '#')) delete manifest[key]

  const stripHeight = 4096
  for (let top = 0; top < height; top += stripHeight) {
    const rows = Math.min(stripHeight, height - top)
    const { data, info } = await image.clone()
      .extract({ left: 0, top, width, height: rows })
      .toColourspace('srgb')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const jxl = await encode(
      {
        data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
        width,
        height: rows
      },
      { quality: 94, effort: 5 }
    )
    const webp = await sharp(data, { raw: info })
      .webp({ quality: 94, alphaQuality: 100, smartSubsample: true })
      .toBuffer()
    const [preferred, fallback] = await Promise.all([
      store(Buffer.from(jxl), 'jxl'),
      store(webp, 'webp')
    ])
    jxlBytes += jxl.byteLength
    fallbackBytes += webp.length
    const number = String(top / stripHeight + 1).padStart(2, '0')
    manifest[assetKey + '#panel-' + number] = [preferred, fallback, width, rows]
  }
  console.log(`Kodeboard: ${width} × ${height} at native resolution`)
}

const selectedSources = kodeboardOnly ? [] : footerOnly ? footerSources : new Set(sources)
for (const source of [...selectedSources].sort()) {
  const url = '/' + source.split('/').map(encodeURIComponent).join('/')
  const file = path.join('public', source)
  const stat = await fs.stat(file).catch(error => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (!stat) continue
  try {
    const isFooter = footerSources.has(source)
    const isArtboard = source.endsWith('.svg')
    const isUi = isArtboard || source.startsWith('images/usbee/')
    const authoredWidth = /-(\d{3,4})\.(?:webp|jpg)$/i.exec(source)?.[1]
    const maxWidth = authoredWidth
      ? Number(authoredWidth)
      : isArtboard
      ? 1440
      : 1600
    const image = sharp(file, { unlimited: isArtboard })
    if (!isFooter)
      image.rotate().resize({
        width: maxWidth,
        height: 8192,
        fit: 'inside',
        withoutEnlargement: true
      })
    const { data, info } = await image
      .toColourspace('srgb')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const { width, height } = info
    const webp = isFooter
      ? null
      : await sharp(data, { raw: info })
          .webp({ quality: isUi ? 88 : 82, effort: 4 })
          .toBuffer()
    const jxl = Buffer.from(
      await encode(
        {
          data: new Uint8ClampedArray(
            data.buffer,
            data.byteOffset,
            data.byteLength
          ),
          width,
          height
        },
        isFooter
          ? { lossless: true, effort: 7 }
          : { quality: isUi ? 88 : 82, effort: 4 }
      )
    )
    const [preferred, fallback] = await Promise.all([
      isFooter || jxl.length < stat.size ? store(jxl, 'jxl') : null,
      webp && webp.length < stat.size ? store(webp, 'webp') : null
    ])
    if (!preferred && !fallback) continue
    manifest[url] = [preferred, fallback, width, height]
    originalBytes += stat.size
    fallbackBytes += fallback ? webp.length : stat.size
    jxlBytes += preferred ? jxl.length : fallback ? webp.length : stat.size
    console.log(
      `${source}: ${stat.size} → ${preferred ? jxl.length : 'original'} JXL / ${
        fallback ? webp.length : 'original'
      } fallback`
    )
  } catch (error) {
    throw new Error(`Could not optimize ${source}`, { cause: error })
  }
}
await fs.writeFile(
  manifestPath,
  `// Generated by scripts/optimize-portfolio-images.mjs.\nexport const portfolioImages = ${JSON.stringify(
    Object.fromEntries(
      Object.keys(manifest).sort().map(key => [key, manifest[key]])
    ),
    null,
    2
  )}\n`
)
console.log({
  images: Object.keys(manifest).length,
  originalBytes,
  jxlBytes,
  fallbackBytes
})
