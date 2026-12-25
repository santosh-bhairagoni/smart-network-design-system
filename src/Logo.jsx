export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Smart Network Design System logo">
      <rect x="30" y="30" width="140" height="140" rx="20" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="145" y2="100" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="122.5" y2="138.97" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="77.5" y2="138.97" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="55" y2="100" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="77.5" y2="61.03" stroke="#2563EB" strokeWidth="1.5" />
      <line x1="100" y1="100" x2="122.5" y2="61.03" stroke="#2563EB" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="8" fill="#2563EB" />
      <circle cx="145" cy="100" r="5" fill="#2563EB" />
      <circle cx="122.5" cy="138.97" r="5" fill="#2563EB" />
      <circle cx="77.5" cy="138.97" r="5" fill="#2563EB" />
      <circle cx="55" cy="100" r="5" fill="#2563EB" />
      <circle cx="77.5" cy="61.03" r="5" fill="#2563EB" />
      <circle cx="122.5" cy="61.03" r="5" fill="#2563EB" />
    </svg>
  )
}
