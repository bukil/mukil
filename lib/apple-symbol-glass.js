import gsap from 'gsap'
import { defineShader, wgsl } from 'shaders/std'

const lensNames = Array.from({ length: 16 }, (_, index) => `lens${index}`)
const vector = value => ({ default: value, transform: vectorValue => vectorValue })
const emptyLens = { x: 0, y: 0, z: 0, w: 0 }

export const glassId = 'symbol-glass'
export const glassEffect = defineShader({
  name: 'AppleSymbolGlass',
  props: {
    ...Object.fromEntries(lensNames.map(name => [name, vector(emptyLens)])),
    tileHalfHeight: { default: 0 },
    surfaceSize: vector({ x: 1, y: 1 }),
    promptBounds: vector(emptyLens),
    promptAlpha: { default: 0 }
  },
  effect: wgsl`
    let point = uv * surfaceSize;
    var color = textureSampleLevel(childTexture, childSampler, uv, 0.0);
    let lenses = array<vec4f, 16>(${lensNames.join(', ')});

    for (var i = 0; i < 16 && tileHalfHeight <= 0.0; i += 1) {
      let lens = lenses[i];
      if (lens.w <= 0.0 || lens.z <= 0.0) { continue; }
      let local = (point - lens.xy) / lens.z;
      let distanceToCenter = length(local);
      if (distanceToCenter >= 1.0) { continue; }

      let height = sqrt(max(1.0 - dot(local, local), 0.0));
      let normal = vec3f(local, height);
      let ray = refract(vec3f(0.0, 0.0, -1.0), normal, 1.0 / 1.46);
      let offset = ray.xy * lens.z * (1.0 + height * 0.45) / max(-ray.z, 0.15);
      let refracted = textureSampleLevel(childTexture, childSampler, (point + offset) / surfaceSize, 0.0);
      let rim = pow(1.0 - height, 3.0);
      let light = 0.5 + 0.5 * dot(normal.xy, normalize(vec2f(-0.5, -0.8)));
      let tint = mix(refracted.rgb, vec3f(1.0), 0.035 + rim * light * 0.22);
      let glass = tint * (1.0 - rim * (1.0 - light) * 0.12);
      color = mix(color, vec4f(glass, 1.0), lens.w * (1.0 - smoothstep(0.98, 1.0, distanceToCenter)));
      break;
    }

    let fieldCount = select(1, 17, tileHalfHeight > 0.0);
    for (var i = 0; i < fieldCount; i += 1) {
      var field: vec4f;
      var alpha: f32;
      if (i == 0) {
        field = promptBounds;
        alpha = promptAlpha;
      } else {
        let tile = lenses[i - 1];
        field = vec4f(tile.xyz, tileHalfHeight);
        alpha = tile.w;
      }
      if (alpha <= 0.0 || field.z <= 0.0) { continue; }
      let local = point - field.xy;
      let radius = min(field.z, field.w);
      let edge = abs(local) - field.zw + radius;
      let distanceToEdge = length(max(edge, vec2f(0.0))) + min(max(edge.x, edge.y), 0.0) - radius;
      if (distanceToEdge < 0.75) {
        let axis = select(vec2f(0.0, 1.0), vec2f(1.0, 0.0), edge.x > edge.y);
        var outward = sign(local) * axis;
        if (all(edge > vec2f(0.0))) { outward = sign(local) * normalize(edge); }
        let bezel = 1.0 - smoothstep(0.0, 14.0, -distanceToEdge);
        let angle = bezel * 1.05;
        let normal = vec3f(outward * sin(angle), cos(angle));
        let ray = refract(vec3f(0.0, 0.0, -1.0), normal, 1.0 / 1.46);
        let offset = ray.xy * 36.0 / max(-ray.z, 0.15);
        let refracted = textureSampleLevel(childTexture, childSampler, (point + offset) / surfaceSize, 0.0);
        let glass = mix(refracted.rgb, vec3f(1.0), 0.10 + bezel * 0.12);
        color = mix(color, vec4f(glass, 1.0), alpha * (1.0 - smoothstep(-0.75, 0.75, distanceToEdge)));
      }
    }

    return color;
  `
})

export function trackSymbolGlass(panel, shader) {
  const matrix = panel.querySelector('[data-symbol-matrix]')
  const grid = panel.querySelector('[data-symbol-grid]')
  const prompt = panel.querySelector('[data-symbol-prompt]')
  const usesPills = panel.hasAttribute('data-guideline-panel')
  const icons = Array.from(grid.children)
  const centers = []
  const sizes = {}
  let frame = 0
  let previousProps

  const readOpacity = element => element.style.opacity === '' ? 1 : Number(element.style.opacity)
  const draw = () => {
    frame = 0
    const matrixX = gsap.getProperty(matrix, 'x')
    const matrixY = gsap.getProperty(matrix, 'y')
    const props = { ...sizes, promptAlpha: prompt ? readOpacity(prompt) : 0 }
    icons.forEach((icon, index) => {
      const { x, y, radius } = centers[index]
      props[lensNames[index]] = {
        x: x + matrixX,
        y: y + matrixY + gsap.getProperty(icon, 'y'),
        z: radius,
        w: readOpacity(icon)
      }
    })
    const sameFrame = previousProps && props.promptAlpha === previousProps.promptAlpha
      && icons.every((_, index) => {
        const { x, y, z, w } = props[lensNames[index]]
        const previous = previousProps[lensNames[index]]
        return x === previous.x && y === previous.y && z === previous.z && w === previous.w
      })
    if (sameFrame) return
    previousProps = props
    shader.update(glassId, props)
  }

  const requestDraw = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  const measure = () => {
    previousProps = undefined
    const bounds = panel.getBoundingClientRect()
    sizes.surfaceSize = { x: Math.max(1, bounds.width), y: Math.max(1, bounds.height) }
    sizes.tileHalfHeight = usesPills ? icons[0].offsetHeight / 2 : 0
    if (prompt) {
      const rect = prompt.getBoundingClientRect()
      sizes.promptBounds = {
        x: rect.left - bounds.left + rect.width / 2,
        y: rect.top - bounds.top + rect.height / 2,
        z: rect.width / 2,
        w: rect.height / 2
      }
    }
    icons.forEach((icon, index) => {
      centers[index] = {
        x: matrix.offsetLeft + grid.offsetLeft + icon.offsetLeft + icon.offsetWidth / 2,
        y: matrix.offsetTop + grid.offsetTop + icon.offsetTop + icon.offsetHeight / 2,
        radius: icon.offsetWidth / 2
      }
    })
    requestDraw()
  }

  const observer = new ResizeObserver(measure)
  observer.observe(panel)
  observer.observe(matrix)
  observer.observe(grid)
  if (prompt) observer.observe(prompt)
  measure()

  return {
    requestDraw,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }
}
