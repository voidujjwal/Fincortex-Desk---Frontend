'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Calendar,
  Trash2,
  Loader2,
  CheckCircle2,
  Pencil,
  Camera,
  BarChart3,
  ArrowUpRight,
  Layers,
  Bell,
  Palette,
  SlidersHorizontal,
  SunMoon,
  Radio,
  ArrowDownToLine,
  Pilcrow,
  FileDown,
  BadgeCheck,
  CircleArrowUp,
  CreditCard,
  Gauge,
} from 'lucide-react';

import { GlassCard } from '@/components/shared/glass-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/providers/auth-provider';
import {
  useProfile,
  useRecentAnalyses,
  useUpdateSettings,
  useUsage,
  useUserSettings,
} from '@/hooks/use-data';
import { useAppStore } from '@/lib/store';
import { getSupabase } from '@/lib/supabase-singleton';
import type { AgentStatus } from '@/lib/types';

const DEMO_KEY = 'fincortex-desk-demo-user';

const AVATAR_GRADIENTS = [
  { name: 'Aurora', value: 'from-primary via-chart-2 to-chart-4' },
  { name: 'Sunset', value: 'from-orange-500 via-rose-500 to-pink-600' },
  { name: 'Ocean', value: 'from-sky-500 via-indigo-500 to-violet-600' },
  { name: 'Mint', value: 'from-emerald-500 via-teal-500 to-cyan-600' },
  { name: 'Grape', value: 'from-fuchsia-500 via-purple-600 to-indigo-600' },
  { name: 'Lava', value: 'from-rose-500 via-red-500 to-amber-500' },
];

const STATUS_MAP: Record<string, AgentStatus> = {
  pending: 'idle',
  running: 'running',
  completed: 'completed',
  failed: 'failed',
  canceled: 'idle',
};

const editSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(50, 'Max 50 characters'),
  avatar_url: z.union([z.literal(''), z.string().trim().url('Enter a valid URL')]),
});

type EditValues = z.infer<typeof editSchema>;
type Meta = { full_name?: string | null; avatar_url?: string | null; avatar_gradient?: string };

type PlanKey = 'free' | 'pro' | 'enterprise';

const PLANS: Record<PlanKey, { label: string; desc: string; badge: string }> = {
  free: { label: 'Free', desc: 'Single-round research with the two free NVIDIA models.', badge: 'bg-muted/60 text-muted-foreground border-border/50' },
  pro: { label: 'Pro', desc: 'Unlimited research, premium LLMs, Medium & Deep analysis.', badge: 'bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-amber-500 border-amber-500/30' },
  enterprise: { label: 'Enterprise', desc: 'Team accounts with dedicated support and higher limits.', badge: 'bg-gradient-to-r from-primary/15 to-chart-4/15 text-primary border-primary/30' },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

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
    <div className="flex items-center justify-between gap-4 py-3.5">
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

function DecisionBadge({ decision }: { decision: string | null }) {
  if (!decision) return null;
  const tone =
    decision === 'BUY'
      ? 'bg-success/10 text-success'
      : decision === 'SELL'
        ? 'bg-destructive/10 text-destructive'
        : 'bg-warning/10 text-warning';
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold ${tone}`}>
      {decision}
    </span>
  );
}

export default function ProfilePage() {
  const { user, signOut, isDemo } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: profile, isLoading } = useProfile();
  const { data: settings } = useUserSettings();
  const updateMut = useUpdateSettings();
  const setStoreSettings = useAppStore((s) => s.setSettings);
  const { data: recent } = useRecentAnalyses(100);
  const { data: usage } = useUsage();

  const [deleting, setDeleting] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gradient, setGradient] = useState(AVATAR_GRADIENTS[0].value);
  const [localMeta, setLocalMeta] = useState<Meta | null>(null);

  const meta: Meta = { ...(user?.user_metadata ?? {}), ...(localMeta ?? {}) };
  const name = meta.full_name || profile?.full_name || 'User';
  const avatarUrl = meta.avatar_url || '';
  const initials = (name || 'U').slice(0, 2).toUpperCase();
  const activeGradient = AVATAR_GRADIENTS.some((g) => g.value === meta.avatar_gradient)
    ? (meta.avatar_gradient as string)
    : AVATAR_GRADIENTS[0].value;

  const plan =
    (profile && 'plan' in profile ? (profile.plan as string | undefined) : undefined) ??
    profile?.subscription ??
    'free';
  const isPro = plan === 'pro' || plan === 'enterprise';
  const planConfig = PLANS[(plan as PlanKey) in PLANS ? (plan as PlanKey) : 'free'] ?? PLANS.free;
  const joinedDate = profile?.joined_at || user?.created_at || new Date().toISOString();

  const analyses = recent || [];
  const usedToday = usage?.used_today ?? 0;
  const dailyLimit = usage?.daily_limit ?? 4;
  const quotaPct = dailyLimit > 0 ? Math.min(100, Math.round((usedToday / dailyLimit) * 100)) : 0;

  const recentItems: {
    id: string;
    ticker: string;
    status: string;
    decision: string | null;
    created_at: string;
  }[] = (analyses as Array<{ id: string; ticker: string; status: string; decision: string | null; created_at: string }>).slice(0, 5);

  const editForm = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { full_name: '', avatar_url: '' },
  });

  function updateSettings(patch: Parameters<typeof updateMut.mutateAsync>[0]) {
    updateMut.mutate(patch, {
      onSuccess: (s) => {
        setStoreSettings(s);
        toast.success('Preferences updated');
      },
      onError: () => toast.error('Failed to save'),
    });
  }

  function openEdit() {
    editForm.reset({
      full_name: name === 'User' ? '' : name,
      avatar_url: avatarUrl || '',
    });
    setGradient(activeGradient);
    setEditOpen(true);
  }

  async function onSaveEdit(values: EditValues) {
    setSaving(true);
    try {
      const nextMeta: Meta = {
        full_name: values.full_name,
        avatar_url: values.avatar_url || '',
        avatar_gradient: gradient,
      };

      if (isDemo) {
        const raw = localStorage.getItem(DEMO_KEY);
        if (raw) {
          const demo = JSON.parse(raw);
          demo.user_metadata = { ...demo.user_metadata, ...nextMeta };
          localStorage.setItem(DEMO_KEY, JSON.stringify(demo));
        }
      } else {
        const supabase = getSupabase();
        const { error } = await supabase.auth.updateUser({ data: nextMeta });
        if (error) throw error;
        if (user?.id) {
          const { error: perr } = await supabase
            .from('profiles')
            .upsert(
              {
                id: user.id,
                email: user.email ?? '',
                full_name: values.full_name,
                avatar_url: values.avatar_url || null,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'id' }
            );
          if (perr) throw perr;
        }
      }

      setLocalMeta(nextMeta);
      toast.success('Profile updated');
      setEditOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      if (isDemo) {
        await signOut();
        toast.success('Demo session cleared');
        router.push('/');
        return;
      }
      const supabase = getSupabase();
      if (user?.id) {
        await supabase.from('user_settings').delete().eq('user_id', user.id);
        await supabase.from('profiles').delete().eq('id', user.id);
      }
      await signOut();
      toast.success('Account data removed');
      router.push('/');
    } catch {
      toast.error('Failed to delete account data');
    } finally {
      setDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8 space-y-4">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const email = user?.email || '';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
      {/* header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your identity, preferences, and account settings.
        </p>
      </motion.div>

      {/* identity card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <GlassCard className="relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-[0.12] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
          <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 -z-10 h-52 w-52 rounded-full bg-chart-4/20 blur-3xl" />

          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={openEdit}
                    className="group relative rounded-full transition-transform hover:scale-105"
                    aria-label="Change avatar"
                  >
                    <Avatar className="h-24 w-24 border-[3px] border-background shadow-[0_0_0_4px_hsl(var(--primary)/0.15)]">
                      <AvatarImage src={avatarUrl} />
                      <AvatarFallback
                        className={`bg-gradient-to-br ${activeGradient} text-2xl font-bold text-white`}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                      <Camera className="h-7 w-7 text-white" />
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent>Change photo or avatar colors</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <h2 className="text-2xl font-bold">{name}</h2>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={openEdit} aria-label="Edit name">
                  <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">{email}</p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge variant="outline" className={`border ${planConfig.badge}`}>
                        <BadgeCheck
                          className={`mr-1 h-3.5 w-3.5 ${isPro ? 'text-current' : 'text-muted-foreground'}`}
                        />
                        {planConfig.label} Plan
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>{planConfig.desc}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                {user?.user_metadata?.email_verified && (
                  <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Verified
                  </Badge>
                )}
                {isDemo && (
                  <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                    Demo Mode
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              {!isPro ? (
                <AlertDialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
                  <AlertDialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-500/90 hover:to-orange-500/90">
                      <CircleArrowUp className="mr-1.5 h-4 w-4" /> Upgrade to Pro
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <CircleArrowUp className="h-5 w-5 text-muted-foreground" /> Upgrade to Pro
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Unlock unlimited research, Deep Research levels, and every premium
                        LLM model (OpenAI, Anthropic, Google, xAI, and more).
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setUpgradeOpen(false)}>Not now</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          setUpgradeOpen(false);
                          toast.info('Upgrade flow coming soon — stay tuned!');
                        }}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-500/90 hover:to-orange-500/90"
                      >
                        Get started
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : (
                <Badge variant="outline" className="border-border/50 bg-muted/40 text-muted-foreground">
                  All Pro features unlocked
                </Badge>
              )}
              <Button variant="outline" onClick={openEdit}>
                <Pencil className="mr-1.5 h-4 w-4" /> Edit Profile
              </Button>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* tabs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6"
      >
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-muted/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <motion.div whileHover={{ y: -3 }}>
                <Card className="h-full bg-muted/20">
                  <CardContent className="p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
                      <BarChart3 className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-2xl font-bold">{analyses.length}</div>
                    <div className="text-xs text-muted-foreground">Research Count</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div whileHover={{ y: -3 }}>
                <Card className="h-full bg-card/20">
                  <CardContent className="p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
                      <Gauge className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-2xl font-bold">{quotaPct}%</div>
                    <div className="text-xs text-muted-foreground">Daily Quota Used</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div whileHover={{ y: -3 }}>
                <Card className="h-full bg-card/20">
                  <CardContent className="p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-xl font-bold capitalize">{plan}</div>
                    <div className="text-xs text-muted-foreground">Subscription</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div whileHover={{ y: -3 }}>
                <Card className="h-full bg-card/20">
                  <CardContent className="p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-lg font-bold leading-tight">{formatDate(joinedDate)}</div>
                    <div className="text-xs text-muted-foreground">Member Since</div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* quota */}
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold">Daily Research Quota</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {usedToday} of {dailyLimit} used today
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Progress value={quotaPct} className="h-2.5 flex-1" />
                <Badge variant={quotaPct >= 100 ? 'destructive' : 'secondary'} className="shrink-0">
                  {usage?.remaining ?? dailyLimit - usedToday} remaining
                </Badge>
              </div>
            </GlassCard>

            {/* recent activity */}
            <GlassCard className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Recent Activity</h3>
                <Link
                  href="/history"
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View all <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {recentItems.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border/60 py-8 text-center">
                  <BarChart3 className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">No research yet</p>
                  <Button size="sm" onClick={() => router.push('/new-analysis')}>
                    Start your first research
                  </Button>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {recentItems.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/analysis/${r.id}`}
                        className="group flex items-center justify-between gap-3 rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-border/60 hover:bg-muted/30"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="font-mono text-sm font-semibold">{r.ticker}</span>
                          <StatusBadge status={STATUS_MAP[r.status] ?? 'idle'} />
                          <DecisionBadge decision={r.decision} />
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-muted-foreground">{formatDate(r.created_at)}</span>
                          <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-colors group-hover:text-primary" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>
          </TabsContent>

          {/* Preferences */}
          <TabsContent value="preferences">
            <GlassCard className="p-5">
              <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <Palette className="h-4 w-4 text-muted-foreground" /> Appearance
              </h3>
              <Separator className="mb-1" />
              <SettingRow icon={SunMoon} title="Theme" desc="Light, dark, or system">
                <Select
                  value={theme || 'dark'}
                  onValueChange={(v) => {
                    setTheme(v);
                    updateSettings({ theme: v as 'light' | 'dark' | 'system' });
                  }}
                >
                  <SelectTrigger className="w-32 bg-muted/30">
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

            <GlassCard className="mt-4 p-5">
              <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" /> Research & display
              </h3>
              <Separator className="mb-1" />
              <SettingRow icon={Radio} title="Streaming Mode" desc="Stream agent output live instead of waiting">
                <Switch
                  checked={settings?.streaming_mode ?? true}
                  onCheckedChange={(v) => updateSettings({ streaming_mode: v })}
                />
              </SettingRow>
              <Separator />
              <SettingRow icon={ArrowDownToLine} title="Auto Scroll" desc="Auto-scroll while agents stream output">
                <Switch
                  checked={settings?.auto_scroll ?? true}
                  onCheckedChange={(v) => updateSettings({ auto_scroll: v })}
                />
              </SettingRow>
              <Separator />
              <SettingRow icon={Pilcrow} title="Markdown Rendering" desc="Render agent output as markdown">
                <Switch
                  checked={settings?.markdown_rendering ?? true}
                  onCheckedChange={(v) => updateSettings({ markdown_rendering: v })}
                />
              </SettingRow>
              <Separator />
              <SettingRow icon={Bell} title="Notifications" desc="Get notified when analyses complete">
                <Switch
                  checked={settings?.notifications_enabled ?? true}
                  onCheckedChange={(v) => updateSettings({ notifications_enabled: v })}
                />
              </SettingRow>
              <Separator />
              <SettingRow icon={FileDown} title="Export Format" desc="Default download format for verdicts">
                <Select
                  value={settings?.export_format || 'markdown'}
                  onValueChange={(v) => updateSettings({ export_format: v as 'markdown' | 'pdf' })}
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
          </TabsContent>

          {/* Account */}
          <TabsContent value="account" className="space-y-4">
            <GlassCard className="p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <User className="h-4 w-4 text-muted-foreground" /> Account Details
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" /> Full name
                  </span>
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {name}
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={openEdit}>
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" /> Email
                  </span>
                  <span className="text-sm font-medium">{email}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <CreditCard className="h-4 w-4 text-muted-foreground" /> Subscription
                  </span>
                  <span className="text-sm font-medium capitalize">{plan}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" /> Joined
                  </span>
                  <span className="text-sm font-medium">{formatDate(joinedDate)}</span>
                </div>
              </div>
            </GlassCard>

            {/* danger zone */}
            <GlassCard className="border-destructive/30 p-5">
              <h3 className="text-sm font-semibold text-destructive">Danger Zone</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Permanently delete your profile, settings, and all research history. This cannot be undone.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="mt-4" disabled={deleting}>
                    {deleting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    Delete Account
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete your profile, settings, and all research
                      history. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Yes, delete everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </GlassCard>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* edit profile dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your display name, avatar, and avatar accent color.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onSaveEdit)} className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border-2 border-border">
                  <AvatarImage src={avatarUrl} />
                  <AvatarFallback className={`bg-gradient-to-br ${gradient} text-lg font-bold text-white`}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Avatar accent</Label>
                  <div className="flex gap-1.5">
                    {AVATAR_GRADIENTS.map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        onClick={() => setGradient(g.value)}
                        aria-label={g.name}
                        className={`h-6 w-6 rounded-full bg-gradient-to-br ${g.value} ring-offset-2 ring-offset-background transition ${
                          gradient === g.value ? 'ring-2 ring-primary' : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <FormField
                control={editForm.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Jane Trader" className="bg-muted/30" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="avatar_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Avatar URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://…" className="bg-muted/30 font-mono text-sm" {...field} />
                    </FormControl>
                    <FormDescription>Leave empty to show your initials.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                  Save changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}