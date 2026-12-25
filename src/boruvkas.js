import { UnionFind } from './unionFind.js'

export function boruvka(nodes, edges) {
  const nodeIds = nodes.map((node) => node.id)
  const unionFind = new UnionFind(nodeIds)
  const accepted = []
  const steps = []

  while (accepted.length < nodes.length - 1) {
    const cheapest = new Map()
    edges.forEach((edge) => {
      const firstRoot = unionFind.find(edge.from)
      const secondRoot = unionFind.find(edge.to)
      if (firstRoot === secondRoot) return
      if (!cheapest.has(firstRoot) || cheapest.get(firstRoot).weight > edge.weight) cheapest.set(firstRoot, edge)
      if (!cheapest.has(secondRoot) || cheapest.get(secondRoot).weight > edge.weight) cheapest.set(secondRoot, edge)
    })
    if (!cheapest.size) break

    const roundEdges = [...new Set(cheapest.values())].sort((a, b) => a.weight - b.weight)
    roundEdges.forEach((edge) => {
      const takes = unionFind.union(edge.from, edge.to)
      if (takes) accepted.push(edge.id)
      steps.push({ edgeId: edge.id, accepted: takes, reason: takes ? 'Accepted — merged two components' : 'Rejected — components were already merged this round' })
    })
  }
  return { steps, accepted }
}
