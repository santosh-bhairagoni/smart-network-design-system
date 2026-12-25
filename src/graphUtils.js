export function isConnected(nodes, edges) {
  if (nodes.length < 2) return false
  const seen = new Set([nodes[0].id])
  const queue = [nodes[0].id]
  while (queue.length) {
    const current = queue.shift()
    edges.forEach((edge) => {
      if (edge.from === current && !seen.has(edge.to)) { seen.add(edge.to); queue.push(edge.to) }
      if (edge.to === current && !seen.has(edge.from)) { seen.add(edge.from); queue.push(edge.from) }
    })
  }
  return seen.size === nodes.length
}

export function totalCost(edges) {
  return edges.reduce((sum, edge) => sum + Number(edge.weight), 0)
}
