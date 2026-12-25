export function bfsPath(nodes, edges, startId, endId) {
  const queue = [startId]; const previous = {}; const visited = new Set([startId]); const steps = []
  while (queue.length) {
    const current = queue.shift()
    if (current === endId) break
    edges.filter((edge) => edge.from === current || edge.to === current).forEach((edge) => {
      const neighbor = edge.from === current ? edge.to : edge.from
      if (visited.has(neighbor)) return
      visited.add(neighbor); queue.push(neighbor); previous[neighbor] = { nodeId: current, edgeId: edge.id }
      steps.push({ edgeId: edge.id, accepted: true, reason: 'Visited — first route in an unweighted graph', visitedNode: neighbor })
    })
  }
  const path = reconstructPath(previous, startId, endId)
  return { steps, path, cost: path.length ? path.length - 1 : Infinity, visited: [...visited], negativeCycle: false }
}
function reconstructPath(previous, startId, endId) { const path = []; let current = endId; while (current) { path.unshift(current); if (current === startId) return path; current = previous[current]?.nodeId } return [] }
