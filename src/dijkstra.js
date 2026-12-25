export function dijkstra(nodes, edges, startId, endId) {
  const distances = Object.fromEntries(nodes.map((node) => [node.id, Infinity]))
  const previous = {}
  const visited = new Set()
  const steps = []
  distances[startId] = 0
  while (visited.size < nodes.length) {
    const current = nodes.map((node) => node.id).filter((id) => !visited.has(id)).sort((a, b) => distances[a] - distances[b])[0]
    if (!current || distances[current] === Infinity) break
    visited.add(current)
    if (current === endId) break
    edges.filter((edge) => edge.from === current || edge.to === current).forEach((edge) => {
      const neighbor = edge.from === current ? edge.to : edge.from
      const candidate = distances[current] + Number(edge.weight)
      steps.push({ edgeId: edge.id, accepted: candidate < distances[neighbor], reason: candidate < distances[neighbor] ? 'Relaxed — found a cheaper route' : 'Skipped — current route is cheaper', visitedNode: current })
      if (candidate < distances[neighbor]) { distances[neighbor] = candidate; previous[neighbor] = { nodeId: current, edgeId: edge.id } }
    })
  }
  return { steps, path: reconstructPath(previous, startId, endId), cost: distances[endId], visited: [...visited], negativeCycle: false }
}
function reconstructPath(previous, startId, endId) { const path = []; let current = endId; while (current) { path.unshift(current); if (current === startId) return path; current = previous[current]?.nodeId } return [] }
