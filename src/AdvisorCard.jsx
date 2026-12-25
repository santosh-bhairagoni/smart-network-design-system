import { Lightbulb } from 'lucide-react'

export default function AdvisorCard({ recommendation, onUse }) {
  return <aside className={`advisor-card ${recommendation.warning ? 'has-warning' : ''}`}><div className="advisor-icon"><Lightbulb size={17} /></div><div className="advisor-content"><span className="panel-kicker">Recommended for this network</span><h3>{recommendation.recommendedName}</h3><p>{recommendation.reason}</p>{recommendation.warning && <p className="advisor-warning">{recommendation.warning}</p>}<p className="advisor-alternatives">Also worth trying: {recommendation.alternatives.map((item) => `${item.name} - ${item.note}`).join('  |  ')}</p><small>Based on textbook time complexity - at this graph size, all options run instantly.</small></div><button className="button soft" onClick={() => onUse(recommendation.recommended)}>Use recommended</button></aside>
}
