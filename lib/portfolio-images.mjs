import { portfolioImages } from './portfolio-image-assets.mjs'

export function imageAsset(src) {
  return typeof src === 'string'
    ? portfolioImages[src] || portfolioImages[encodeURI(src)]
    : undefined
}

export function webpImage(src) {
  return imageAsset(src)?.[1] || src
}

export function imageSet(src) {
  const jxl = imageAsset(src)?.[0]
  return jxl
    ? `image-set(url("${jxl}") type("image/jxl"), url("${webpImage(src)}"))`
    : undefined
}

export function imageBackground(src) {
  const enhanced = imageSet(src)
  return {
    backgroundImage: `url("${webpImage(src)}")`,
    ...(enhanced && {
      '@supports (background-image: image-set(url("") type("image/jxl")))': {
        backgroundImage: enhanced
      }
    })
  }
}

export function imageSources(src, srcSet) {
  if (!srcSet) return { jxl: imageAsset(src)?.[0] }
  const candidates = srcSet
    .split(',')
    .map(candidate => candidate.trim().split(/\s+/))
  return {
    jxl: candidates.every(([url]) => imageAsset(url)?.[0])
      ? candidates
          .map(([url, width]) => `${imageAsset(url)[0]} ${width}`)
          .join(', ')
      : undefined,
    fallback: candidates
      .map(([url, width]) => `${webpImage(url)} ${width}`)
      .join(', ')
  }
}
