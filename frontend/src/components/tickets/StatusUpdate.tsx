import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { changeTicketStatus } from '../../api/tickets';
import { getErrorMessage } from '../../api/client';
import type { TicketStatus } from '../../types/ticket';
import { STATUS_LABELS } from '../../types/ticket';
import { useAllowedStatuses } from '../../hooks/useAllowedStatuses';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

type Props = {
  ticketId: number;
  currentStatus: TicketStatus;
};

export function StatusUpdate({ ticketId, currentStatus }: Props) {
  const allowed = useAllowedStatuses(currentStatus);
  const [nextStatus, setNextStatus] = useState<TicketStatus | ''>('');
  const [error, setError] = useState<string>();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (status: TicketStatus) => changeTicketStatus(ticketId, status),
    onSuccess: () => {
      setError(undefined);
      setNextStatus('');
      void queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
      void queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  if (allowed.length === 0) {
    return <p className="text-sm text-slate-500">No further status changes allowed.</p>;
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <Select
        label="Change status"
        value={nextStatus}
        onChange={(e) => setNextStatus(e.target.value as TicketStatus)}
      >
        <option value="">Select next status</option>
        {allowed.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      <Button
        type="button"
        disabled={!nextStatus || mutation.isPending}
        onClick={() => nextStatus && mutation.mutate(nextStatus)}
      >
        Update status
      </Button>
      {error ? <p className="text-sm text-red-600 sm:col-span-2">{error}</p> : null}
    </div>
  );
}
