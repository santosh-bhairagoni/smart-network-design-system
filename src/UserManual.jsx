import { BookOpen, X } from 'lucide-react'

export default function UserManual({ onClose }) {
  const steps = [
    ['Add nodes', 'Click Add Node in Network Builder, or load an Application example.'],
    ['Connect them', 'Draw an edge between two nodes and set its weight or cost.'],
    ['Pick a problem type', 'Choose Minimum Spanning Tree to connect everyone cheaply, or Shortest Path to find a route between two nodes.'],
    ['Run and compare algorithms', 'Select up to 3 algorithms and watch them work step by step.'],
    ['Check the results card', 'See total cost, best cost, savings, or path length.'],
  ]
  return <div className="modal-backdrop" onClick={onClose}><aside className="manual-panel" onClick={(event) => event.stopPropagation()}><div className="viva-head"><div><span className="panel-kicker">Quick start</span><h2><BookOpen size={22} /> User Manual</h2></div><button onClick={onClose} aria-label="Close User Manual"><X size={19} /></button></div><div className="manual-steps">{steps.map(([title, text], index) => <article key={title}><span>{index + 1}</span><div><strong>{title}</strong><p>{text}</p></div></article>)}</div></aside></div>
}
