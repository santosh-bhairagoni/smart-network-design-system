import { useEffect, useState } from 'react'
import { ArrowRight, Check, Pause, Play, RotateCcw } from 'lucide-react'
import GraphCanvas from './GraphCanvas'
import { aStar } from './aStar'
import { bellmanFord } from './bellmanFord'
import { bfsPath } from './bfsPath'
import { dijkstra } from './dijkstra'
import { formatMoney } from './algorithms'
import AdvisorCard from './AdvisorCard'
import { recommendAlgorithm } from './graphAdvisor'

const methods = [
  { id: 'dijkstra', name: "Dijkstra's", note: 'Weighted, non-negative', run: dijkstra },
  { id: 'bellmanFord', name: 'Bellman-Ford', note: 'Handles negative weights', run: bellmanFord },
  { id: 'bfsPath', name: 'BFS', note: 'Unweighted shortest path', run: bfsPath },
  { id: 'aStar', name: 'A* Search', note: 'Heuristic-guided search', run: aStar },
]

export default function ShortestPath({ network }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [selected, setSelected] = useState(['dijkstra', 'aStar'])
  const [runs, setRuns] = useState(null)
  const [stepIndex, setStepIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')
  const recommendation = recommendAlgorithm({ nodes: network.nodes, edges: network.edges, mode: 'shortestPath', startNode: start, endNode: end })
  const hasNegative = network.edges.some((edge) => Number(edge.weight) < 0)
  useEffect(() => { setRuns(null); setStepIndex(-1); setPlaying(false); setMessage('') }, [network])
  useEffect(() => { if (!playing || !runs || stepIndex >= maxSteps(runs) - 1) { if (playing && runs && stepIndex >= maxSteps(runs) - 1) setPlaying(false); return undefined }; const timer = window.setTimeout(() => setStepIndex((index) => index + 1), 650); return () => window.clearTimeout(timer) }, [playing, runs, stepIndex])
  const toggle = (id) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : current.length < 2 ? [...current, id] : current)
  const useRecommended = (id) => setSelected((current) => current.includes(id) ? current : current.length < 2 ? [...current, id] : [id, current[0]])
  const runSelected = () => { if (!start || !end || start === end) return setMessage('Choose two different nodes.'); if (hasNegative && selected.includes('dijkstra')) return setMessage("This graph has a negative edge weight - Dijkstra's Algorithm would give an incorrect result here, so Bellman-Ford is required, not just suggested."); const next = Object.fromEntries(selected.map((id) => { const method = methods.find((item) => item.id === id); return [id, method.run(network.nodes, network.edges, start, end)] })); setRuns(next); setStepIndex(-1); setPlaying(false); setMessage('') }
  const reset = () => { setRuns(null); setStepIndex(-1); setPlaying(false) }
  const steps = runs ? maxSteps(runs) : 0
  return <div className="shortest-path"><AdvisorCard recommendation={recommendation} onUse={useRecommended} /><div className="path-controls panel"><label>Start node<select value={start} onChange={(event) => setStart(event.target.value)}><option value="">Choose start</option>{network.nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</select></label><ArrowRight size={17} className="path-arrow" /><label>End node<select value={end} onChange={(event) => setEnd(event.target.value)}><option value="">Choose end</option>{network.nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</select></label><button className="button primary" onClick={runSelected} disabled={network.nodes.length < 2}><Play size={15} />Run path search</button></div><div className="path-methods">{methods.map((method) => <button key={method.id} className={`path-method ${selected.includes(method.id) ? 'selected' : ''}`} onClick={() => toggle(method.id)}><span className="select-box">{selected.includes(method.id) && <Check size={14} />}</span><strong>{method.name}</strong><small>{method.note}</small></button>)}</div><p className="selection-note">Pick up to 2 algorithms to compare. BFS treats every edge as one hop.</p>{hasNegative && selected.includes('dijkstra') && <div className="warning">This graph has a negative edge weight - Dijkstra's Algorithm is not valid for this selection. Choose Bellman-Ford instead.</div>}{message && <div className="warning">{message}</div>}{runs && <><div className="race-caption">Shortest path compares routes between two nodes. It does not build a tree connecting every node.</div><div className="library-panels path-panels">{selected.map((id) => <PathPanel key={id} network={network} result={runs[id]} stepIndex={stepIndex} method={methods.find((item) => item.id === id)} />)}</div><div className="global-controls"><strong>Shared step {Math.max(0, stepIndex + 1)} / {steps}</strong><button className="button soft" disabled={stepIndex >= steps - 1} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</button><button className="button soft" disabled={stepIndex >= steps - 1} onClick={() => { setPlaying(false); setStepIndex((index) => Math.min(steps - 1, index + 1)) }}><ArrowRight size={15} />Next Step</button><button className="button ghost" onClick={reset}><RotateCcw size={15} />Reset</button></div></>}</div>
}
function maxSteps(runs) { return Math.max(...Object.values(runs).map((run) => run.steps.length), 0) }
function PathPanel({ network, result, stepIndex, method }) { const current = result.steps[stepIndex]; const pathEdges = new Set(result.path.slice(1).map((nodeId, index) => network.edges.find((edge) => (edge.from === result.path[index] && edge.to === nodeId) || (edge.to === result.path[index] && edge.from === nodeId))?.id).filter(Boolean)); const names = Object.fromEntries(network.nodes.map((node) => [node.id, node.label])); const pathText = result.path.length ? result.path.map((id) => names[id]).join(' → ') : result.negativeCycle ? 'Negative cycle detected' : 'No path found'; return <article className="panel library-panel"><div className="panel-header"><div><span className="panel-kicker">{method.note}</span><h3>{method.name}</h3></div><span className="status-dot">{Math.max(0, stepIndex + 1)} / {result.steps.length}</span></div><GraphCanvas network={network} activeEdge={current?.edgeId} mstEdges={[...pathEdges]} compact /><p className="library-narration">{current ? current.reason : 'Ready to search'}</p><div className="path-result"><span>Path found</span><strong>{pathText}</strong><span>{result.negativeCycle ? 'Negative cycle' : `Cost: ${result.cost === Infinity ? '-' : method.id === 'bfsPath' ? `${result.cost} hops` : formatMoney(result.cost)}`}</span><span>Visited: {result.visited.length} / {network.nodes.length} nodes</span></div></article> }
