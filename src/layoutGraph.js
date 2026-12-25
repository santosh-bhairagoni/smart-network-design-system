export function autoArrange(nodes, edges) {
  if (nodes.length < 2) return nodes.map((node) => ({ ...node }))
  const count = nodes.length
  const columns = Math.ceil(Math.sqrt(count))
  const rows = Math.ceil(count / columns)
  const next = nodes.map((node, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    return { ...node, x: 9 + (column / Math.max(1, columns - 1)) * 82, y: 9 + (row / Math.max(1, rows - 1)) * 82 }
  })
  const byId = Object.fromEntries(next.map((node) => [node.id, node]))
  const iterations = count > 35 ? 280 : count > 20 ? 200 : 100
  const repulsion = count > 35 ? 26 : 18
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const force = Object.fromEntries(next.map((node) => [node.id, { x: 0, y: 0 }]))
    for (let first = 0; first < next.length; first += 1) {
      for (let second = first + 1; second < next.length; second += 1) {
        const a = next[first]; const b = next[second]; let dx = a.x - b.x; let dy = a.y - b.y
        if (Math.abs(dx) + Math.abs(dy) < 0.001) { dx = (first + 1) * 0.13; dy = (second + 1) * 0.17 }
        const distance = Math.max(Math.hypot(dx, dy), 1); const push = repulsion / (distance * distance)
        force[a.id].x += dx / distance * push; force[a.id].y += dy / distance * push; force[b.id].x -= dx / distance * push; force[b.id].y -= dy / distance * push
      }
    }
    edges.forEach((edge) => { const a = byId[edge.from]; const b = byId[edge.to]; if (!a || !b) return; const dx = b.x - a.x; const dy = b.y - a.y; const distance = Math.max(Math.hypot(dx, dy), 1); const pull = Math.min((distance - 22) * 0.003, 0.12); force[a.id].x += dx * pull; force[a.id].y += dy * pull; force[b.id].x -= dx * pull; force[b.id].y -= dy * pull })
    const damping = iteration < 30 ? 0.55 : 0.28
    next.forEach((node) => { node.x = Math.max(5, Math.min(95, node.x + force[node.id].x * damping)); node.y = Math.max(5, Math.min(95, node.y + force[node.id].y * damping)) })
  }
  const visualScale = Math.max(.58, 1 - Math.max(0, count - 15) * .012)
  const minimumDistance = 2 * 6.5 * visualScale + 1.5
  for (let pass = 0; pass < 12; pass += 1) {
    for (let first = 0; first < count; first += 1) for (let second = first + 1; second < count; second += 1) {
      const a = next[first]; const b = next[second]; let dx = a.x - b.x; let dy = a.y - b.y; const distance = Math.hypot(dx, dy)
      if (distance >= minimumDistance) continue
      if (distance < 0.001) { dx = 1; dy = 0 }
      const amount = (minimumDistance - Math.max(distance, 0.001)) / 2; const length = Math.max(Math.hypot(dx, dy), 1)
      a.x = Math.max(5, Math.min(95, a.x + dx / length * amount)); a.y = Math.max(5, Math.min(95, a.y + dy / length * amount)); b.x = Math.max(5, Math.min(95, b.x - dx / length * amount)); b.y = Math.max(5, Math.min(95, b.y - dy / length * amount))
    }
  }
  const minX = Math.min(...next.map((node) => node.x)); const maxX = Math.max(...next.map((node) => node.x)); const minY = Math.min(...next.map((node) => node.y)); const maxY = Math.max(...next.map((node) => node.y))
  const width = Math.max(maxX - minX, 1); const height = Math.max(maxY - minY, 1)
  next.forEach((node) => { node.x = 9 + ((node.x - minX) / width) * 82; node.y = 9 + ((node.y - minY) / height) * 82 })
  return next
}
