import {
  CandlestickChart,
  Landmark,
  Newspaper,
  MessagesSquare,
  Gauge,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  ShieldAlert,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { AGENT_CONFIG } from '@/lib/constants';
import type { AgentKey } from '@/lib/types';

export const AGENT_ICONS: Record<string, LucideIcon> = {
  CandlestickChart,
  Landmark,
  Newspaper,
  MessagesSquare,
  Gauge,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  ShieldAlert,
  UserRound,
};

export function AgentIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon =
    AGENT_ICONS[AGENT_CONFIG[name as AgentKey]?.icon] ?? UserRound;
  return <Icon className={className} />;
}
