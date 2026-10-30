import { Moon, Sun } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '@/context/ThemeContext';

export function ThemeToggle({ className, invert = false }: { className?: string; invert?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
      aria-pressed={isDark}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
      className={clsx(
        'group relative grid size-10 place-items-center overflow-hidden rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-yellow-rgb))] motion-reduce:transition-none',
        invert
          ? 'border-white/15 bg-white/5 text-white/80 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white'
          : 'border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))] hover:-translate-y-0.5 hover:bg-[rgb(var(--theme-surface-rgb))]',
        className,
      )}
    >
      <span
        className={clsx(
          'absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
          isDark ? 'bg-[radial-gradient(circle_at_top,_rgba(255,199,44,0.2),transparent_58%)]' : 'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.7),transparent_58%)]',
        )}
        aria-hidden
      />
      {isDark ? (
        <Sun className="relative size-[18px] text-[rgb(var(--brand-yellow-rgb))] transition-transform duration-300 group-hover:rotate-12" aria-hidden />
      ) : (
        <Moon className="relative size-[18px] text-[rgb(var(--theme-text-rgb))] transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
      )}
    </button>
  );
}
