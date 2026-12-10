// Bound full-screen HDR passes by pixel count, even on high-DPI displays.
export function renderQuality(
  width,
  height,
  deviceRatio = 1,
  lightweight = false
) {
  const mobile = width < 760 || (height < 600 && width < 1200)
  const pixelBudget = lightweight ? 720000 : 1600000
  const pixelRatio = Math.min(
    Math.max(1, deviceRatio),
    lightweight ? 1 : mobile ? 1.25 : 1.5,
    Math.sqrt(pixelBudget / Math.max(1, width * height))
  )
  const effectBudget = lightweight ? 540000 : 1080000
  const effectRatio = Math.min(
    pixelRatio,
    Math.sqrt(effectBudget / Math.max(1, width * height))
  )
  return { pixelRatio, effectRatio }
}
