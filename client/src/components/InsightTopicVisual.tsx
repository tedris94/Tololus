import { BookOpen, Lightbulb, Network, Sparkles } from 'lucide-react';

const themes: Record<
  string,
  { icon: typeof Network; gradient: string; accent: string }
> = {
  'Business & Innovation': {
    icon: Network,
    gradient: 'from-navy via-navy to-brand/80',
    accent: 'bg-brand/30',
  },
  'Education & Opportunity': {
    icon: BookOpen,
    gradient: 'from-[#0a2744] via-navy to-brand/70',
    accent: 'bg-white/10',
  },
  'Technology & Transformation': {
    icon: Sparkles,
    gradient: 'from-navy via-[#0d2140] to-brand',
    accent: 'bg-brand/25',
  },
};

export function InsightTopicVisual({
  category,
  title,
  featured = false,
  className = '',
}: {
  category: string;
  title: string;
  featured?: boolean;
  className?: string;
}) {
  const theme = themes[category] || {
    icon: Lightbulb,
    gradient: 'from-navy to-brand/80',
    accent: 'bg-brand/20',
  };
  const Icon = theme.icon;

  return (
    <div
      className={`relative overflow-hidden rounded-[1.25rem] bg-gradient-to-br ${theme.gradient} ${className}`}
      role="img"
      aria-label={`Illustration for ${title}`}
    >
      <div className={`absolute -right-8 -top-8 h-36 w-36 rounded-full ${theme.accent} blur-2xl`} />
      <div className="absolute -bottom-10 -left-6 h-40 w-40 rounded-[2rem] bg-white/5" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.12),transparent_55%)]" />
      <div
        className={`relative flex h-full flex-col justify-between p-5 text-white sm:p-6 ${
          featured ? 'min-h-[16rem] sm:min-h-[20rem]' : 'min-h-[11rem]'
        }`}
      >
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
          <Icon size={18} aria-hidden="true" />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">{category}</p>
          {featured && (
            <p className="mt-2 line-clamp-3 font-display text-lg font-bold leading-snug sm:text-xl">{title}</p>
          )}
        </div>
      </div>
    </div>
  );
}
