import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchTickets } from '../api/tickets';
import { SearchBar } from '../components/tickets/SearchBar';
import { StatusFilter } from '../components/tickets/StatusFilter';
import { TicketTable } from '../components/tickets/TicketTable';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import type { TicketStatus } from '../types/ticket';

export function TicketListPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['tickets', { search: debouncedSearch, status, page }],
    queryFn: () =>
      fetchTickets({
        search: debouncedSearch || undefined,
        status: status || undefined,
        page,
        limit: 10,
      }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tickets</h1>
          <p className="text-slate-600">Search, filter, and manage support requests.</p>
        </div>
        <Link to="/tickets/new">
          <Button>New ticket</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SearchBar value={search} onChange={setSearch} />
        <StatusFilter value={status} onChange={setStatus} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : isError ? (
        <ErrorAlert title="Could not load tickets" message={String(error)} onRetry={() => refetch()} />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          title="No tickets found"
          description="Try adjusting search or filters, or create a new ticket."
          actionLabel="Create ticket"
          actionTo="/tickets/new"
        />
      ) : (
        <>
          <TicketTable tickets={data?.items ?? []} />
          {data ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {data.pagination.page} of {data.pagination.totalPages}
                {isFetching ? ' · Updating…' : ''}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
