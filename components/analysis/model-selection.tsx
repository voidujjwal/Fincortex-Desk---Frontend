'use client';

import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { AgentIcon } from '@/components/shared/agent-icon';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { MODEL_AGENTS } from '@/lib/constants';
import { useModels } from '@/hooks/use-data';
import type { ModelSelection, ModelOption } from '@/lib/types';

export function ModelSelection({
  selections,
  onChange,
  defaults,
}: {
  selections: ModelSelection;
  onChange: (agent: string, model: string) => void;
  defaults?: ModelSelection;
}) {
  const { data: models, isLoading } = useModels();

  return (
    <GlassCard className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <Cpu className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-base font-semibold">Model Selection</h2>
        <span className="text-xs text-muted-foreground">
          Choose which AI model powers each agent
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {MODEL_AGENTS.map((a) => (
            <Skeleton key={a.key} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : (
        <Accordion type="multiple" defaultValue={MODEL_AGENTS.map((a) => a.key)}>
          {MODEL_AGENTS.map((agent) => {
            const options = models?.[agent.key] ?? [];
            const selected = selections[agent.key] || defaults?.[agent.key] || options[0]?.id || '';
            return (
              <AccordionItem key={agent.key} value={agent.key} className="border-border/60">
                <AccordionTrigger className="hover:no-underline py-3">
                  <div className="flex items-center gap-2.5">
                    <AgentIcon
                      name={agent.key}
                      className="h-4 w-4 text-primary"
                    />
                    <span className="text-sm font-medium">{agent.label}</span>
                    {selected && (
                      <motion.span
                        key={selected}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="ml-1 rounded-md bg-muted px-2 py-0.5 text-[10px] font-mono text-muted-foreground"
                      >
                        {selected}
                      </motion.span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <Select
                    value={selected}
                    onValueChange={(v) => onChange(agent.key, v)}
                  >
                    <SelectTrigger className="bg-muted/30">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.length === 0 ? (
                        <SelectItem value={selected || 'default'} disabled>
                          No models configured
                        </SelectItem>
                      ) : (
                        options.map((opt: ModelOption) => (
                          <SelectItem key={opt.id} value={opt.id}>
                            <span className="flex items-center gap-2">
                              <span>{opt.label}</span>
                              {opt.provider && (
                                <span className="text-xs text-muted-foreground">
                                  · {opt.provider}
                                </span>
                              )}
                            </span>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </GlassCard>
  );
}
