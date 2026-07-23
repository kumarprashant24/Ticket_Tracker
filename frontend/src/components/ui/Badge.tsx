import type { TicketPriority, TicketStatus } from '../../types/ticket';
import { cn } from '../../utils/cn';

const statusStyles: Record<TicketStatus, string> = {
  OPEN: 'bg-sky-100 text-sky-800',
  IN_PROGRESS: 'bg-amber-100 text-amber-900',
  RESOLVED: 'bg-emerald-100 text-emerald-800',
  CLOSED: 'bg-slate-200 text-slate-700',
  CANCELLED: 'bg-rose-100 text-rose-800',
};

const priorityStyles: Record<TicketPriority, string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  URGENT: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status, label }: { status: TicketStatus; label: string }) {
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', statusStyles[status])}>
      {label}
    </span>
  );
}

export function PriorityBadge({ priority, label }: { priority: TicketPriority; label: string }) {
  return (
    <span
      className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', priorityStyles[priority])}
    >
      {label}
    </span>
  );
}
