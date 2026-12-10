/* eslint-disable @next/next/no-img-element */
import { forwardRef } from 'react'
import {
  imageAsset,
  imageSources,
  webpImage
} from '../lib/portfolio-images.mjs'

const pictureStyle = { display: 'contents' }

const PortfolioImage = forwardRef(function PortfolioImage(
  { src, srcSet, sizes, width, height, alt = '', artDirection, ...props },
  ref
) {
  const asset = imageAsset(src)
  const source = imageSources(src, srcSet)
  const alternate = artDirection && imageSources(undefined, artDirection.srcSet)
  const image = (
    <img
      {...props}
      ref={ref}
      alt={alt}
      src={webpImage(src)}
      srcSet={source.fallback || srcSet}
      sizes={sizes}
      width={width ?? asset?.[2]}
      height={height ?? asset?.[3]}
    />
  )
  if (!alternate && !source.jxl) return image
  return (
    <picture style={pictureStyle}>
      {alternate?.jxl && (
        <source
          type="image/jxl"
          media={artDirection.media}
          srcSet={alternate.jxl}
          sizes={artDirection.sizes}
        />
      )}
      {alternate && (
        <source
          media={artDirection.media}
          srcSet={alternate.fallback}
          sizes={artDirection.sizes}
        />
      )}
      {source.jxl && (
        <source type="image/jxl" srcSet={source.jxl} sizes={sizes} />
      )}
      {image}
    </picture>
  )
})

export default PortfolioImage
