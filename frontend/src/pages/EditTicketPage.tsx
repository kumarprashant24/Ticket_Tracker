import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchTicket, updateTicket } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { TicketForm, type TicketFormValues } from '../components/tickets/TicketForm';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { useState } from 'react';

export function EditTicketPage() {
  const { id } = useParams();
  const ticketId = Number(id);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => fetchTicket(ticketId),
    enabled: Number.isFinite(ticketId),
  });

  const mutation = useMutation({
    mutationFn: (values: TicketFormValues) =>
      updateTicket(ticketId, {
        title: values.title,
        description: values.description,
        priority: values.priority,
      }),
    onSuccess: () => {
      void navigate(`/tickets/${ticketId}`);
    },
    onError: (err) => setServerError(getErrorMessage(err)),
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
      <ErrorAlert title="Could not load ticket" message={String(error)} onRetry={() => refetch()} />
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Edit ticket</h1>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <TicketForm
          submitLabel="Save changes"
          showStatus={false}
          isSubmitting={mutation.isPending}
          serverError={serverError}
          defaultValues={{
            title: data.title,
            description: data.description,
            priority: data.priority,
            status: data.status,
          }}
          onSubmit={async (values) => mutation.mutateAsync(values)}
        />
      </div>
    </div>
  );
}
