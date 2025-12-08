'use client';

import { useTheme } from './theme-provider';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  const isNightOwl = theme === 'night-owl';

  return (
    <button
      onClick={toggleTheme}
      className={`group relative flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-300 ${
        isNightOwl
          ? 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--cyan-400)/0.3)]'
          : 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--cyan-400)/0.3)]'
      } ${className}`}
      title={isNightOwl ? 'Switch to Early Riser (Light)' : 'Switch to Night Owl (Dark)'}
    >
      {/* Toggle Track */}
      <div className="relative w-12 h-6 rounded-full bg-[hsl(var(--bg-muted))] p-0.5 transition-colors">
        {/* Toggle Thumb */}
        <div
          className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300 flex items-center justify-center ${
            isNightOwl
              ? 'left-0.5 bg-gradient-to-br from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-600))]'
              : 'left-[calc(100%-1.375rem)] bg-gradient-to-br from-amber-400 to-orange-500'
          }`}
        >
          {isNightOwl ? (
            // Moon icon
            <svg className="w-3 h-3 text-[hsl(var(--bg-base))]" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          ) : (
            // Sun icon
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Label */}
      {showLabel && (
        <span className="text-sm font-medium text-[hsl(var(--text-secondary))] min-w-[80px]">
          {isNightOwl ? 'Night Owl' : 'Early Riser'}
        </span>
      )}
    </button>
  );
}

// Compact version for navbar
export function ThemeToggleCompact({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  const isNightOwl = theme === 'night-owl';

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-lg transition-all hover:bg-[hsl(var(--bg-subtle))] ${className}`}
      title={isNightOwl ? 'Switch to Early Riser (Light)' : 'Switch to Night Owl (Dark)'}
    >
      {isNightOwl ? (
        // Moon icon for dark mode
        <svg
          className="w-5 h-5 text-[hsl(var(--cyan-400))]"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      ) : (
        // Sun icon for light mode
        <svg
          className="w-5 h-5 text-amber-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  );
}
