export function generateRandomNetwork(count) {
  const positions = Array.from({ length: count }, (_, index) => [50 + Math.cos(index / count * Math.PI * 2) * 40, 50 + Math.sin(index / count * Math.PI * 2) * 40])
  const nodes = Array.from({ length: count }, (_, index) => ({
    id: `node-random-${index + 1}`,
    label: index < 26 ? String.fromCharCode(65 + index) : `N${index - 25}`,
    x: positions[index][0],
    y: positions[index][1],
  }))
  const edges = []
  const degrees = Array(count).fill(0)
  const addEdge = (from, to) => { edges.push({ id: `edge-random-${edges.length + 1}`, from: nodes[from].id, to: nodes[to].id, weight: Math.floor(Math.random() * 20) + 1 }); degrees[from] += 1; degrees[to] += 1 }
  for (let index = 1; index < count; index += 1) {
    const candidates = Array.from({ length: index }, (_, candidate) => candidate).filter((candidate) => degrees[candidate] < 4)
    const parent = candidates[Math.floor(Math.random() * candidates.length)] ?? (index - 1)
    addEdge(index, parent)
  }
  for (let from = 0; from < count; from += 1) {
    for (let to = from + 1; to < count; to += 1) {
      if (degrees[from] < 4 && degrees[to] < 4 && !edges.some((edge) => edge.from === nodes[from].id && edge.to === nodes[to].id) && Math.random() < 0.22) addEdge(from, to)
    }
  }
  return { nodes, edges }
}

export function validateNetwork(value) {
  if (!value || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) return 'The file must contain nodes and edges arrays.'
  if (value.nodes.length > 50) return 'Networks may contain at most 50 nodes.'
  const nodeIds = new Set()
  for (const node of value.nodes) {
    if (!node || typeof node.id !== 'string' || typeof node.label !== 'string' || !Number.isFinite(Number(node.x)) || !Number.isFinite(Number(node.y))) return 'Each node needs id, label, x, and y fields.'
    if (nodeIds.has(node.id)) return 'Node ids must be unique.'
    nodeIds.add(node.id)
  }
  const edgeIds = new Set()
  for (const edge of value.edges) {
    if (!edge || typeof edge.id !== 'string' || typeof edge.from !== 'string' || typeof edge.to !== 'string' || !Number.isFinite(Number(edge.weight)) || Number(edge.weight) === 0) return 'Each edge needs id, from, to, and a non-zero numeric weight.'
    if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to) || edge.from === edge.to) return 'Edges must connect two existing, different nodes.'
    if (edgeIds.has(edge.id)) return 'Edge ids must be unique.'
    edgeIds.add(edge.id)
  }
  return null
}
