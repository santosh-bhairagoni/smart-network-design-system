export function totalCost(edges) {
  return edges.reduce((sum, edge) => sum + Number(edge.weight), 0)
}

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

export function kruskal(nodes, edges) {
  const parent = Object.fromEntries(nodes.map((node) => [node.id, node.id]))
  const rank = Object.fromEntries(nodes.map((node) => [node.id, 0]))
  const find = (id) => parent[id] === id ? id : (parent[id] = find(parent[id]))
  const union = (a, b) => {
    const rootA = find(a); const rootB = find(b)
    if (rootA === rootB) return false
    if (rank[rootA] < rank[rootB]) parent[rootA] = rootB
    else if (rank[rootA] > rank[rootB]) parent[rootB] = rootA
    else { parent[rootB] = rootA; rank[rootA] += 1 }
    return true
  }
  const steps = []; const accepted = []
  ;[...edges].sort((a, b) => a.weight - b.weight).forEach((edge) => {
    const takes = union(edge.from, edge.to)
    if (takes) accepted.push(edge.id)
    steps.push({ edgeId: edge.id, accepted: takes, reason: takes ? 'Accepted' : 'Rejected (would form a cycle)' })
  })
  return { steps, accepted }
}

export function prim(nodes, edges, startId = nodes[0]?.id) {
  if (!startId || !nodes.length) return { steps: [], accepted: [] }
  const visited = new Set([startId]); const steps = []; const accepted = []
  while (visited.size < nodes.length) {
    const frontier = edges.filter((edge) => (visited.has(edge.from) && !visited.has(edge.to)) || (visited.has(edge.to) && !visited.has(edge.from)))
    if (!frontier.length) break
    const edge = [...frontier].sort((a, b) => a.weight - b.weight)[0]
    const next = visited.has(edge.from) ? edge.to : edge.from
    visited.add(next); accepted.push(edge.id)
    steps.push({ edgeId: edge.id, accepted: true, reason: 'Accepted — adds a new node to the tree' })
  }
  return { steps, accepted }
}

export function formatMoney(value) {
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}
