'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import {
  Settings as SettingsIcon,
  Palette,
  Bell,
  Server,
  Keyboard,
  SlidersHorizontal,
  SunMoon,
  BellRing,
  Radio,
  ArrowDownToLine,
  Pilcrow,
  FileDown,
} from 'lucide-react';

import { GlassCard } from '@/components/shared/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserSettings, useUpdateSettings } from '@/hooks/use-data';
import { useAppStore } from '@/lib/store';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';

function SettingRow({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { data: settings, isLoading } = useUserSettings();
  const updateMut = useUpdateSettings();
  const setStoreSettings = useAppStore((s) => s.setSettings);
  const [apiEndpoint, setApiEndpoint] = useState('');

  useEffect(() => {
    if (settings) {
      setApiEndpoint(settings.api_endpoint || '');
      setStoreSettings({
        theme: settings.theme,
        notifications_enabled: settings.notifications_enabled,
        streaming_mode: settings.streaming_mode,
        auto_scroll: settings.auto_scroll,
        markdown_rendering: settings.markdown_rendering,
        export_format: settings.export_format,
        api_endpoint: settings.api_endpoint,
      });
    }
  }, [settings, setStoreSettings]);

  function update(patch: Parameters<typeof updateMut.mutateAsync>[0]) {
    updateMut.mutate(patch, {
      onSuccess: (s) => {
        setStoreSettings(s);
        toast.success('Settings updated');
      },
      onError: () => toast.error('Failed to save'),
    });
  }


  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Settings</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize your research terminal experience.
        </p>
      </motion.div>

      {/* appearance */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-4"
      >
        <GlassCard className="p-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Palette className="h-4 w-4 text-muted-foreground" /> Appearance
          </h2>
          <Separator className="mb-2" />
          <SettingRow icon={SunMoon} title="Theme" desc="Light, dark, or system">
            <Select
              value={theme || 'dark'}
              onValueChange={(v) => {
                setTheme(v);
                update({ theme: v as 'light' | 'dark' | 'system' });
              }}
            >
              <SelectTrigger className="w-28 bg-muted/30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </SettingRow>
        </GlassCard>
      </motion.div>

      {/* streaming & display */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-4"
      >
        <GlassCard className="p-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" /> Streaming & Display
          </h2>
          <Separator className="mb-2" />
          <SettingRow
            icon={Radio}
            title="Streaming Mode"
            desc="Stream agent output live instead of waiting for completion"
          >
            <Switch
              checked={settings?.streaming_mode ?? true}
              onCheckedChange={(v) => update({ streaming_mode: v })}
            />
          </SettingRow>
          <Separator />
          <SettingRow
            icon={ArrowDownToLine}
            title="Auto Scroll"
            desc="Auto-scroll streaming panels as new content arrives"
          >
            <Switch
              checked={settings?.auto_scroll ?? true}
              onCheckedChange={(v) => update({ auto_scroll: v })}
            />
          </SettingRow>
          <Separator />
          <SettingRow
            icon={Pilcrow}
            title="Markdown Rendering"
            desc="Render agent output as formatted markdown"
          >
            <Switch
              checked={settings?.markdown_rendering ?? true}
              onCheckedChange={(v) => update({ markdown_rendering: v })}
            />
          </SettingRow>
        </GlassCard>
      </motion.div>

      {/* notifications + export */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-4"
      >
        <GlassCard className="p-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Bell className="h-4 w-4 text-muted-foreground" /> Notifications & Export
          </h2>
          <Separator className="mb-2" />
          <SettingRow
            icon={BellRing}
            title="Notifications"
            desc="Get notified when analyses complete"
          >
            <Switch
              checked={settings?.notifications_enabled ?? true}
              onCheckedChange={(v) => update({ notifications_enabled: v })}
            />
          </SettingRow>
          <Separator />
          <SettingRow
            icon={FileDown}
            title="Export Format"
            desc="Default format for downloading verdicts"
          >
            <Select
              value={settings?.export_format || 'markdown'}
              onValueChange={(v) =>
                update({ export_format: v as 'markdown' | 'pdf' })
              }
            >
              <SelectTrigger className="w-32 bg-muted/30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="markdown">Markdown</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
              </SelectContent>
            </Select>
          </SettingRow>
        </GlassCard>
      </motion.div>

      {/* API endpoint */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mb-4"
      >
        <GlassCard className="p-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Server className="h-4 w-4 text-muted-foreground" /> API Endpoint
          </h2>
          <Separator className="mb-4" />
          <div className="space-y-2">
            <Label htmlFor="api_endpoint">Backend URL</Label>
            <div className="flex gap-2">
              <Input
                id="api_endpoint"
                placeholder="http://localhost:8000"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                className="bg-muted/30 font-mono text-sm"
              />
              <Button
                onClick={() => {
                  update({ api_endpoint: apiEndpoint || null });
                  if (typeof window !== 'undefined') {
                    if (apiEndpoint) {
                      window.localStorage.setItem('api_endpoint', apiEndpoint);
                    } else {
                      window.localStorage.removeItem('api_endpoint');
                    }
                  }
                }}
              >
                Save
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              The FastAPI + TradingAgents backend URL. Leave empty to use the default.
            </p>
          </div>
        </GlassCard>
      </motion.div>

      {/* keyboard shortcuts */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <GlassCard className="p-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Keyboard className="h-4 w-4 text-muted-foreground" /> Keyboard Shortcuts
          </h2>
          <Separator className="mb-4" />
          <div className="grid gap-2 sm:grid-cols-2">
            {KEYBOARD_SHORTCUTS.map((s) => (
              <div
                key={s.action}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-3 py-2"
              >
                <span className="text-sm">{s.action}</span>
                <span className="flex items-center gap-1">
                  {s.keys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-mono font-medium"
                    >
                      {k}
                    </kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
