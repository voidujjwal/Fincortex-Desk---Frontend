/**
 * Theme registry. Each entry maps to styles/themes/<id>.css, which defines
 * the full token set under [data-theme='<id>'] (light) and
 * [data-theme='<id>'].dark (dark). To add a theme: copy a theme file,
 * change its values, import it in app/layout.tsx and list it here.
 */
export const THEMES = [
  { id: 'frost-slate', label: 'Frost and slate' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: ThemeId = 'frost-slate';
