import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { createTicket } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { useCurrentUser } from '../contexts/CurrentUserContext';
import { TicketForm, type TicketFormValues } from '../components/tickets/TicketForm';
import { useState } from 'react';

export function CreateTicketPage() {
  const navigate = useNavigate();
  const { userId } = useCurrentUser();
  const [serverError, setServerError] = useState<string>();

  const mutation = useMutation({
    mutationFn: (values: TicketFormValues) =>
      createTicket({
        ...values,
        createdBy: userId,
      }),
    onSuccess: (ticket) => {
      void navigate(`/tickets/${ticket.id}`);
    },
    onError: (err) => setServerError(getErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Create ticket</h1>
      <p className="mt-1 text-slate-600">Submit a new support request.</p>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <TicketForm
          submitLabel="Create ticket"
          isSubmitting={mutation.isPending}
          serverError={serverError}
          onSubmit={async (values) => mutation.mutateAsync(values)}
        />
      </div>
    </div>
  );
}
