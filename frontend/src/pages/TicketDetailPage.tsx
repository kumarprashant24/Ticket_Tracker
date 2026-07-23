import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTicket } from '../api/tickets';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types/ticket';
import { formatDateTime } from '../utils/date';
import { StatusUpdate } from '../components/tickets/StatusUpdate';
import { CommentList } from '../components/tickets/CommentList';
import { CommentForm } from '../components/tickets/CommentForm';
import { Button } from '../components/ui/Button';

export function TicketDetailPage() {
  const { id } = useParams();
  const ticketId = Number(id);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => fetchTicket(ticketId),
    enabled: Number.isFinite(ticketId),
  });

  if (!Number.isFinite(ticketId)) {
    return <ErrorAlert title="Invalid ticket ID" />;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorAlert
        title="Ticket not found"
        message={String(error)}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link to="/tickets" className="text-sm text-brand-700 hover:underline">
            ← Back to tickets
          </Link>
          <h1 className="mt-2 text-2xl font-bold">{data.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={data.status} label={STATUS_LABELS[data.status]} />
            <PriorityBadge priority={data.priority} label={PRIORITY_LABELS[data.priority]} />
          </div>
        </div>
        <Link to={`/tickets/${data.id}/edit`}>
          <Button variant="secondary">Edit ticket</Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-slate-700">{data.description}</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">Comments</h2>
            <CommentList comments={data.comments} />
            <div className="mt-6 border-t border-slate-100 pt-6">
              <CommentForm ticketId={data.id} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold">Details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Created by</dt>
                <dd>{data.creator.name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Assignee</dt>
                <dd>{data.assignee?.name ?? 'Unassigned'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Created</dt>
                <dd>{formatDateTime(data.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Updated</dt>
                <dd>{formatDateTime(data.updatedAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">Status</h2>
            <StatusUpdate ticketId={data.id} currentStatus={data.status} />
          </section>
        </aside>
      </div>
    </div>
  );
}
