import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchTickets } from '../api/tickets';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { TicketTable } from '../components/tickets/TicketTable';
import { Button } from '../components/ui/Button';
import { STATUS_LABELS, type TicketStatus } from '../types/ticket';
import { StatusBadge } from '../components/ui/Badge';

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tickets', { page: 1, limit: 100 }],
    queryFn: () => fetchTickets({ page: 1, limit: 100 }),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorAlert title="Failed to load dashboard" message={String(error)} onRetry={() => refetch()} />
    );
  }

  const items = data?.items ?? [];
  const counts = (Object.keys(STATUS_LABELS) as TicketStatus[]).map((status) => ({
    status,
    count: items.filter((t) => t.status === status).length,
  }));

  const recent = items.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Overview of support ticket activity.</p>
        </div>
        <Link to="/tickets/new">
          <Button>Create ticket</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {counts.map(({ status, count }) => (
          <div key={status} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <StatusBadge status={status} label={STATUS_LABELS[status]} />
            <p className="mt-3 text-3xl font-semibold">{count}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent tickets</h2>
          <Link to="/tickets" className="text-sm text-brand-700 hover:underline">
            View all
          </Link>
        </div>
        <TicketTable tickets={recent} />
      </section>
    </div>
  );
}
