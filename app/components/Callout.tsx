import { AlertTriangle, CircleX, Info } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';

type CalloutType = 'info' | 'warn' | 'error';

/*
 * Uniform geometry for every intent - identical border width, radius and
 * padding so stacked callouts align. Intent only changes color (border + icon)
 * and a faint tint. Body stays full-contrast for readability; error reads as
 * urgent purely through its red, not through extra structural weight.
 */
const styles: Record<CalloutType, { container: string; icon: string; IconComponent: typeof Info }> = {
  info: {
    // Keyed off the brand token so it tracks --color-fd-primary in both modes
    // (softer indigo in dark) instead of hardcoded Tailwind indigo.
    container: 'border-fd-primary/42 bg-fd-primary/[0.05]',
    icon: 'text-fd-primary',
    IconComponent: Info,
  },
  warn: {
    container: 'border-amber-500/45 bg-amber-500/[0.035]',
    icon: 'text-amber-500 dark:text-amber-400',
    IconComponent: AlertTriangle,
  },
  error: {
    container: 'border-red-500/50 bg-red-500/[0.05]',
    icon: 'text-red-500 dark:text-red-400',
    IconComponent: CircleX,
  },
};

type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'type' | 'icon'> & {
  title?: ReactNode;
  type?: CalloutType;
  icon?: ReactNode;
};

export const Callout = forwardRef<HTMLDivElement, CalloutProps>(
  ({ className = '', children, title, type = 'info', icon, ...props }, ref) => {
    const { container, icon: iconClass, IconComponent } = styles[type];

    return (
      <div
        ref={ref}
        data-callout={type}
        className={`my-6 flex flex-row gap-3 rounded-lg border p-4 text-sm ${container} ${className}`}
        {...props}
      >
        {icon ?? <IconComponent className={`mt-0.5 size-4 shrink-0 ${iconClass}`} />}
        <div className="min-w-0 flex-1">
          {title ? <p className="not-prose mb-1.5 font-semibold">{title}</p> : null}
          <div className="prose-no-margin">{children}</div>
        </div>
      </div>
    );
  },
);

Callout.displayName = 'Callout';
