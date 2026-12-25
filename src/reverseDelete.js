import { isConnected } from './graphUtils.js'

export function reverseDelete(nodes, edges) {
  const remaining = [...edges]
  const steps = []
  const sorted = [...edges].sort((first, second) => second.weight - first.weight)
  sorted.forEach((edge) => {
    const withoutEdge = remaining.filter((candidate) => candidate.id !== edge.id)
    const removable = isConnected(nodes, withoutEdge)
    if (removable) remaining.splice(remaining.findIndex((candidate) => candidate.id === edge.id), 1)
    steps.push({ edgeId: edge.id, accepted: !removable, reason: removable ? 'Removed — the graph stays connected' : 'Kept — removing it would disconnect the graph' })
  })
  return { steps, accepted: remaining.map((edge) => edge.id) }
}
