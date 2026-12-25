export function aStar(nodes, edges, startId, endId) {
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node])); const open = new Set([startId]); const g = Object.fromEntries(nodes.map((node) => [node.id, Infinity])); const previous = {}; const steps = []; const visited = new Set(); g[startId] = 0
  const edgeScale = Math.min(...edges.map((edge) => { const from = byId[edge.from]; const to = byId[edge.to]; const distance = Math.hypot((from?.x || 0) - (to?.x || 0), (from?.y || 0) - (to?.y || 0)); return distance ? Number(edge.weight) / distance : Infinity }), 0)
  const heuristic = (id) => { const from = byId[id]; const to = byId[endId]; return Math.hypot((from?.x || 0) - (to?.x || 0), (from?.y || 0) - (to?.y || 0)) * edgeScale }
  while (open.size) {
    const current = [...open].sort((a, b) => (g[a] + heuristic(a)) - (g[b] + heuristic(b)))[0]
    open.delete(current); visited.add(current); if (current === endId) break
    edges.filter((edge) => edge.from === current || edge.to === current).forEach((edge) => { const neighbor = edge.from === current ? edge.to : edge.from; const candidate = g[current] + Number(edge.weight); const improved = candidate < g[neighbor]; steps.push({ edgeId: edge.id, accepted: improved, reason: improved ? 'Chosen — best estimated route so far' : 'Skipped — a better estimate exists', visitedNode: current }); if (improved) { g[neighbor] = candidate; previous[neighbor] = { nodeId: current, edgeId: edge.id }; open.add(neighbor) } })
  }
  return { steps, path: reconstructPath(previous, startId, endId), cost: g[endId], visited: [...visited], negativeCycle: false }
}
function reconstructPath(previous, startId, endId) { const path = []; let current = endId; while (current) { path.unshift(current); if (current === startId) return path; current = previous[current]?.nodeId } return [] }
