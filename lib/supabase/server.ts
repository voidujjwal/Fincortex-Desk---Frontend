import { createClient as createClientBase } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();
  const token = cookieStore.get('sb-access-token')?.value;

  return createClientBase(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined,
    }
  );
}
