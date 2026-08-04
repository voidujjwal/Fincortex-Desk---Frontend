import {
  CandlestickChart,
  Landmark,
  Newspaper,
  MessageSquare,
  Gauge,
  TrendingUp,
  TrendingDown,
  Crosshair,
  ShieldAlert,
  Bot,
  type LucideIcon,
} from 'lucide-react';
import { AGENT_CONFIG } from '@/lib/constants';
import type { AgentKey } from '@/lib/types';

export const AGENT_ICONS: Record<string, LucideIcon> = {
  CandlestickChart,
  Landmark,
  Newspaper,
  MessageSquare,
  Gauge,
  TrendingUp,
  TrendingDown,
  Crosshair,
  ShieldAlert,
  Bot,
};

export function AgentIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon =
    AGENT_ICONS[AGENT_CONFIG[name as AgentKey]?.icon] ?? Bot;
  return <Icon className={className} />;
}
