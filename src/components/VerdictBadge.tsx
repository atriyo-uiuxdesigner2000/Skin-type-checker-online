import { AlertTriangle, CheckCircle2, HelpCircle, MinusCircle, XCircle } from 'lucide-react';
import { VerdictLevel } from '../types/skincare';
import { VERDICT_STYLES } from '../utils/verdicts';

interface VerdictBadgeProps {
  verdict: VerdictLevel;
  compact?: boolean;
}

export function VerdictBadge({ verdict, compact = false }: VerdictBadgeProps) {
  const style = VERDICT_STYLES[verdict];

  const Icon =
    style.iconName === 'check'
      ? CheckCircle2
      : style.iconName === 'alert'
      ? AlertTriangle
      : style.iconName === 'minus'
      ? MinusCircle
      : style.iconName === 'x'
      ? XCircle
      : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap shrink-0 ${style.bgClass} ${style.textClass} ${style.borderClass} ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1.5 text-sm'
      }`}
    >
      <Icon className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
      <span>{compact ? style.shortLabel : style.label}</span>
    </span>
  );
}
