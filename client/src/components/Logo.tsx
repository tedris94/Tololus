import { Link } from 'react-router-dom';

export function Logo({ className = '', light = false }: { className?: string; light?: boolean }) {
  const color = light ? 'text-white' : 'text-brand';
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Tololus Global Resources home">
      <span className={`font-display text-2xl font-extrabold tracking-tight ${color}`}>TGR</span>
      <span
        className={`hidden sm:flex flex-col leading-[1.05] text-[9px] font-semibold uppercase tracking-[0.14em] ${
          light ? 'text-white/75' : 'text-brand'
        }`}
      >
        <span>Tololus</span>
        <span>Global</span>
        <span>Resources</span>
      </span>
    </Link>
  );
}
