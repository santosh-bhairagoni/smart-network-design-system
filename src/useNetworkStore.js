import { useEffect, useReducer } from 'react'

const starter = { nodes: [], edges: [] }
const historyLimit = 20
const savedHistoryLimit = 10
function snapshot(state) { return { nodes: state.nodes, edges: state.edges } }
function commit(state, next) {
  return { ...state, ...next, past: [...(state.past || []), snapshot(state)].slice(-historyLimit), future: [] }
}
function reducer(state, action) {
  switch (action.type) {
    case 'load': return commit(state, action.value)
    case 'saveToHistory': { const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, label: action.label, savedAt: new Date().toISOString(), nodes: state.nodes.map((node) => ({ ...node })), edges: state.edges.map((edge) => ({ ...edge })) }; return { ...state, history: [entry, ...(state.history || [])].slice(0, savedHistoryLimit) } }
    case 'loadFromHistory': { const entry = (state.history || []).find((item) => item.id === action.id); return entry ? reducer(state, { type: 'load', value: { nodes: entry.nodes, edges: entry.edges } }) : state }
    case 'deleteFromHistory': return { ...state, history: (state.history || []).filter((entry) => entry.id !== action.id) }
    case 'addNode': return commit(state, { nodes: [...state.nodes, action.node], edges: state.edges })
    case 'moveNode': return commit(state, { nodes: state.nodes.map((node) => node.id === action.id ? { ...node, x: action.x, y: action.y } : node), edges: state.edges })
    case 'layout': return commit(state, { nodes: action.nodes, edges: state.edges })
    case 'addEdge': return commit(state, { nodes: state.nodes, edges: [...state.edges, action.edge] })
    case 'deleteNode': return commit(state, { nodes: state.nodes.filter((node) => node.id !== action.id), edges: state.edges.filter((edge) => edge.from !== action.id && edge.to !== action.id) })
    case 'deleteEdge': return commit(state, { nodes: state.nodes, edges: state.edges.filter((edge) => edge.id !== action.id) })
    case 'reset': return commit(state, starter)
    case 'undo': { const past = state.past || []; if (!past.length) return state; const previous = past[past.length - 1]; return { ...previous, past: past.slice(0, -1), future: [snapshot(state), ...(state.future || [])].slice(0, historyLimit) } }
    case 'redo': { const future = state.future || []; if (!future.length) return state; const next = future[0]; return { ...next, past: [...(state.past || []), snapshot(state)].slice(-historyLimit), future: future.slice(1) } }
    default: return state
  }
}
export function useNetworkStore() {
  const [network, dispatch] = useReducer(reducer, starter, () => {
    try { const saved = JSON.parse(localStorage.getItem('smart-network') || 'null'); const history = JSON.parse(localStorage.getItem('smart-network-history') || '[]'); return saved?.nodes && saved?.edges ? { nodes: saved.nodes, edges: saved.edges, past: [], future: [], history: Array.isArray(history) ? history.slice(0, savedHistoryLimit) : [] } : { ...starter, past: [], future: [], history: Array.isArray(history) ? history.slice(0, savedHistoryLimit) : [] } } catch { return { ...starter, past: [], future: [], history: [] } }
  })
  useEffect(() => localStorage.setItem('smart-network', JSON.stringify({ nodes: network.nodes, edges: network.edges })), [network.nodes, network.edges])
  useEffect(() => localStorage.setItem('smart-network-history', JSON.stringify(network.history || [])), [network.history])
  return [network, dispatch]
}
