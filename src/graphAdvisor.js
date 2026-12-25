export function recommendAlgorithm({ nodes = [], edges = [], mode }) {
  if (mode === 'mst') {
    const nodeCount = nodes.length
    const possibleEdges = nodeCount * (nodeCount - 1) / 2
    const density = possibleEdges ? edges.length / possibleEdges : 0
    const dense = density >= 0.3
    const recommended = dense ? 'prim' : 'kruskal'
    const alternatives = dense && nodeCount >= 8
      ? [{ name: "Boruvka's", id: 'boruvka', note: "Boruvka's processes many edges per round - useful if this network were split across multiple machines." }, { name: 'Reverse-Delete', id: 'reverseDelete', note: 'Educational - shows the MST problem from the opposite direction.' }]
      : [{ name: dense ? "Kruskal's" : "Prim's", id: dense ? 'kruskal' : 'prim', note: dense ? 'A clear edge-by-edge comparison for a dense graph.' : 'A strong alternative when you want to grow from a chosen node.' }, { name: 'Reverse-Delete', id: 'reverseDelete', note: 'Educational - shows the MST problem from the opposite direction.' }]
    return { recommended, recommendedName: dense ? "Prim's Algorithm" : "Kruskal's Algorithm", reason: dense ? "This graph is dense - Prim's grows the tree without needing to sort every edge." : "This graph is sparse - Kruskal's sorts a small edge list efficiently.", alternatives, density }
  }

  const hasNegative = edges.some((edge) => Number(edge.weight) < 0)
  const allEqualOne = edges.length > 0 && edges.every((edge) => Number(edge.weight) === 1)
  const hasPositions = nodes.length > 0 && nodes.every((node) => Number.isFinite(Number(node.x)) && Number.isFinite(Number(node.y)))
  let recommended = 'dijkstra'; let recommendedName = "Dijkstra's Algorithm"; let reason = 'General-purpose shortest path for graphs with non-negative weights.'; let alternatives
  if (hasNegative) { recommended = 'bellmanFord'; recommendedName = 'Bellman-Ford Algorithm'; reason = 'Bellman-Ford can safely reason about negative edge weights and report negative cycles.'; alternatives = [{ name: "Dijkstra's", id: 'dijkstra', note: 'Fast for non-negative weights, but invalid when a negative edge exists.' }, { name: 'A* Search', id: 'aStar', note: 'Uses positions to guide the search, but also requires non-negative weights.' }] }
  else if (allEqualOne) { recommended = 'bfsPath'; recommendedName = 'BFS'; reason = 'All connections have equal cost - BFS finds the shortest path without needing weights at all.'; alternatives = [{ name: "Dijkstra's", id: 'dijkstra', note: 'Reliable for weighted graphs, though unnecessary when every edge costs one.' }, { name: 'A* Search', id: 'aStar', note: 'Can use positions to guide a weighted search.' }] }
  else if (hasPositions) { recommended = 'aStar'; recommendedName = 'A* Search'; reason = "A* uses the nodes' positions as a shortcut, so it explores fewer nodes than Dijkstra's to reach the same answer."; alternatives = [{ name: "Dijkstra's", id: 'dijkstra', note: 'The dependable general-purpose baseline for non-negative weights.' }, { name: 'BFS', id: 'bfsPath', note: 'Useful only when every edge should count as one hop.' }] }
  else alternatives = [{ name: 'A* Search', id: 'aStar', note: 'Can be faster when useful node positions are available.' }, { name: 'BFS', id: 'bfsPath', note: 'Useful only when every edge should count as one hop.' }]
  return { recommended, recommendedName, reason, warning: hasNegative ? "This graph has a negative edge weight - Dijkstra's Algorithm would give an incorrect result here, so Bellman-Ford is required, not just suggested." : undefined, alternatives }
}
