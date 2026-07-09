import { AlertTriangle, CircleX, Info } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';

type CalloutType = 'info' | 'warn' | 'error';

const styles: Record<CalloutType, { container: string; icon: string; IconComponent: typeof Info }> = {
  info: {
    container: 'border-indigo-500/30 bg-indigo-500/10',
    icon: 'text-indigo-400',
    IconComponent: Info,
  },
  warn: {
    container: 'border-amber-500/30 bg-amber-500/10',
    icon: 'text-amber-400',
    IconComponent: AlertTriangle,
  },
  error: {
    container: 'border-red-500/30 bg-red-500/10',
    icon: 'text-red-400',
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
          <div className="text-fd-foreground/75 prose-no-margin">{children}</div>
        </div>
      </div>
    );
  },
);

Callout.displayName = 'Callout';
