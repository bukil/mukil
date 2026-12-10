import { Vector3, Box3 } from 'three'

// Weld small surface details into a coarse mesh for the Canvas 2D renderer.
export function prepareDakshaPreview(model) {
  model.updateMatrixWorld(true)
  const bounds = new Box3().setFromObject(model)
  const center = bounds.getCenter(new Vector3())
  const size = bounds.getSize(new Vector3())
  const scale = 24 / Math.max(size.x, size.y, size.z)
  const point = new Vector3()
  const positions = []
  const vertices = new Map()
  const groups = []
  for (const part of model.children) {
    const faces = []
    const seen = new Set()
    part.traverse(mesh => {
      if (!mesh.isMesh) return
      const attribute = mesh.geometry.getAttribute('position')
      const index = mesh.geometry.index
      const mapped = Array.from({ length: attribute.count }, (_, i) => {
        point.fromBufferAttribute(attribute, i).applyMatrix4(mesh.matrixWorld)
        point.sub(center).multiplyScalar(scale).round()
        const coordinates = point.toArray()
        const key = coordinates.join()
        if (!vertices.has(key)) {
          vertices.set(key, positions.length / 3)
          positions.push(...coordinates)
        }
        return vertices.get(key)
      })
      for (let i = 0; i < (index?.count ?? attribute.count); i += 3) {
        const a = mapped[index ? index.getX(i) : i]
        const b = mapped[index ? index.getX(i + 1) : i + 1]
        const c = mapped[index ? index.getX(i + 2) : i + 2]
        if (a === b || b === c || c === a) continue
        const key = [a, b, c].sort((first, second) => first - second).join()
        if (seen.has(key)) continue
        seen.add(key)
        faces.push(a, b, c)
      }
    })
    if (faces.length)
      groups.push({ name: part.userData.part || part.name, faces })
  }
  return { positions, groups }
}
