export function downloadMstSvg(network, acceptedIds, fileName = 'mst-result.svg') {
  const accepted = new Set(acceptedIds)
  const edges = network.edges.filter((edge) => accepted.has(edge.id))
  const nodes = network.nodes
  const names = Object.fromEntries(nodes.map((node) => [node.id, node.label]))
  const width = 1600
  const height = 1000
  const padding = 110
  const scale = Math.max(.42, 1 - Math.max(0, nodes.length - 8) * .035)
  const radius = 26 * scale
  const edgeWidth = Math.max(2.5, 6 * scale)
  const nodeStrokeWidth = Math.max(2.5, 6 * scale)
  const labelFontSize = Math.max(14, 18 * scale)
  const nodeFontSize = Math.max(14, 20 * scale)
  const labelPadding = nodes.length <= 8 ? 10 : 7
  const totalCost = edges.reduce((sum, edge) => sum + Number(edge.weight || 0), 0)
  const xs = nodes.map((node) => Number(node.x) || 50)
  const ys = nodes.map((node) => Number(node.y) || 50)
  const minX = Math.min(...xs, 0); const maxX = Math.max(...xs, 100); const minY = Math.min(...ys, 0); const maxY = Math.max(...ys, 100)
  const point = (node) => ({ x: padding + ((Number(node.x) - minX) / Math.max(1, maxX - minX)) * (width - padding * 2), y: padding + ((Number(node.y) - minY) / Math.max(1, maxY - minY)) * (height - padding * 2) })
  const byId = Object.fromEntries(nodes.map((node) => [node.id, point(node)]))
  const edgeMarkup = edges.map((edge) => { const from = byId[edge.from]; const to = byId[edge.to]; const label = String(edge.weight); const labelWidth = Math.max(34, label.length * labelFontSize * .65 + labelPadding * 2); const labelX = (from.x + to.x) / 2; const labelY = (from.y + to.y) / 2 - 12; return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#2563EB" stroke-width="${edgeWidth}" stroke-linecap="round" /><rect x="${labelX - labelWidth / 2}" y="${labelY - labelFontSize - labelPadding / 2}" width="${labelWidth}" height="${labelFontSize + labelPadding}" rx="${(labelFontSize + labelPadding) / 2}" fill="#FFFFFF" fill-opacity=".94" stroke="#B8C7E5" stroke-width="1.5" /><text x="${labelX}" y="${labelY}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${labelFontSize}" font-weight="700" fill="#1E3A8A">${escapeXml(label)}</text>` }).join('')
  const nodeMarkup = nodes.map((node) => { const position = byId[node.id]; return `<circle cx="${position.x}" cy="${position.y}" r="${radius}" fill="#2563EB" stroke="#FFFFFF" stroke-width="${nodeStrokeWidth}" filter="url(#node-shadow)" /><text x="${position.x}" y="${position.y + nodeFontSize * .4}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${nodeFontSize}" font-weight="700" fill="#FFFFFF">${escapeXml(names[node.id])}</text>` }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="background-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F7F9FC" /><stop offset="100%" stop-color="#EAF1FF" /></linearGradient><filter id="node-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#1E3A8A" flood-opacity=".2" /></filter></defs><rect width="100%" height="100%" fill="url(#background-gradient)" /><text x="60" y="58" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#1E3A8A">Minimum Spanning Tree</text>${edgeMarkup}${nodeMarkup}<text x="60" y="952" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#1E3A8A">Nodes: ${nodes.length}  ·  Edges: ${network.edges.length}  ·  MST cost: ${totalCost}</text></svg>`
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = fileName; link.click(); URL.revokeObjectURL(link.href)
}
function escapeXml(value) { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&apos;', '"': '&quot;' })[character]) }
