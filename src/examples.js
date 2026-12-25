export const examples = [
  { id: 'road', title: 'Road Network', subtitle: 'Towns + distances', icon: '⌁', nodes: ['A','B','C','D','E'], edges: [[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,3,8],[2,4,10],[3,4,2]] },
  { id: 'telecom', title: 'Telecom Network', subtitle: 'Towers + cable cost', icon: '⌁', nodes: ['A','B','C','D','E','F'], edges: [[0,1,6],[0,2,3],[1,2,2],[1,3,7],[2,4,5],[3,4,1],[3,5,4],[4,5,3]] },
  { id: 'campus', title: 'Campus Network', subtitle: 'Buildings + cable runs', icon: '⌁', nodes: ['A','B','C','D','E'], edges: [[0,1,3],[0,2,6],[1,2,2],[1,3,4],[2,3,1],[2,4,5],[3,4,3]] },
  { id: 'power', title: 'Power Grid', subtitle: 'Substations + line cost', icon: '⌁', nodes: ['A','B','C','D','E','F'], edges: [[0,1,8],[0,2,4],[1,2,3],[1,3,6],[2,3,5],[2,4,7],[3,5,2],[4,5,4],[3,4,1]] },
]

export function buildExample(example) {
  const positions = [[18,50],[38,20],[38,80],[65,28],[65,72],[84,50]]
  const nodes = example.nodes.map((label, index) => ({ id: `node-${label}`, label, x: positions[index][0], y: positions[index][1] }))
  return { nodes, edges: example.edges.map(([from, to, weight], index) => ({ id: `edge-${index}-${example.id}`, from: nodes[from].id, to: nodes[to].id, weight })) }
}
