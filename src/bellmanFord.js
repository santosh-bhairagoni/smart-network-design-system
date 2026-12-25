export function bellmanFord(nodes, edges, startId, endId) {
  const distances = Object.fromEntries(nodes.map((node) => [node.id, Infinity]))
  const previous = {}; const steps = []; distances[startId] = 0
  for (let pass = 0; pass < nodes.length - 1; pass += 1) {
    let changed = false
    edges.forEach((edge) => {
      for (const [from, to] of [[edge.from, edge.to], [edge.to, edge.from]]) {
        if (distances[from] === Infinity) continue
        const candidate = distances[from] + Number(edge.weight)
        const improved = candidate < distances[to]
        steps.push({ edgeId: edge.id, accepted: improved, reason: improved ? `Pass ${pass + 1}: route improved` : `Pass ${pass + 1}: no improvement`, visitedNode: to })
        if (improved) { distances[to] = candidate; previous[to] = { nodeId: from, edgeId: edge.id }; changed = true }
      }
    })
    if (!changed) break
  }
  let negativeCycle = false
  edges.forEach((edge) => { for (const [from, to] of [[edge.from, edge.to], [edge.to, edge.from]]) if (distances[from] !== Infinity && distances[from] + Number(edge.weight) < distances[to]) negativeCycle = true })
  return { steps, path: negativeCycle ? [] : reconstructPath(previous, startId, endId), cost: negativeCycle ? -Infinity : distances[endId], visited: [...new Set(steps.map((step) => step.visitedNode).filter(Boolean))], negativeCycle }
}
function reconstructPath(previous, startId, endId) { const path = []; let current = endId; const seen = new Set(); while (current && !seen.has(current)) { seen.add(current); path.unshift(current); if (current === startId) return path; current = previous[current]?.nodeId } return [] }
