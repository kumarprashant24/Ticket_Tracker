import type { TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

export function Textarea({ label, error, className, id, ...props }: Props) {
  const areaId = id ?? props.name;
  return (
    <div className="space-y-1">
      {label ? (
        <label htmlFor={areaId} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      ) : null}
      <textarea
        id={areaId}
        className={cn(
          'min-h-[120px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20',
          error && 'border-red-500',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
