import { Link } from 'react-router-dom';
import type { TicketListItem } from '../../types/ticket';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../types/ticket';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { formatDateTime } from '../../utils/date';

type Props = {
  tickets: TicketListItem[];
};

export function TicketTable({ tickets }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium hidden md:table-cell">Assignee</th>
            <th className="px-4 py-3 font-medium hidden lg:table-cell">Created</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={`/tickets/${ticket.id}`} className="font-medium text-brand-700 hover:underline">
                  {ticket.title}
                </Link>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={ticket.status} label={STATUS_LABELS[ticket.status]} />
              </td>
              <td className="px-4 py-3">
                <PriorityBadge
                  priority={ticket.priority}
                  label={PRIORITY_LABELS[ticket.priority]}
                />
              </td>
              <td className="px-4 py-3 hidden md:table-cell text-slate-600">
                {ticket.assignee?.name ?? '—'}
              </td>
              <td className="px-4 py-3 hidden lg:table-cell text-slate-500">
                {formatDateTime(ticket.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
