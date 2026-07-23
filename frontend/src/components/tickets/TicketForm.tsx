import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import type { TicketPriority, TicketStatus } from '../../types/ticket';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../types/ticket';

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().min(1, 'Description is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED']),
});

export type TicketFormValues = z.infer<typeof schema>;

type Props = {
  defaultValues?: Partial<TicketFormValues>;
  onSubmit: (values: TicketFormValues) => Promise<void>;
  submitLabel: string;
  showStatus?: boolean;
  isSubmitting?: boolean;
  serverError?: string;
};

export function TicketForm({
  defaultValues,
  onSubmit,
  submitLabel,
  showStatus = true,
  isSubmitting,
  serverError,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      status: 'OPEN',
      ...defaultValues,
    },
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      {serverError ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      ) : null}
      <Input label="Title" {...register('title')} error={errors.title?.message} />
      <Textarea
        label="Description"
        {...register('description')}
        error={errors.description?.message}
      />
      <Select label="Priority" {...register('priority')} error={errors.priority?.message}>
        {(Object.keys(PRIORITY_LABELS) as TicketPriority[]).map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABELS[p]}
          </option>
        ))}
      </Select>
      {showStatus ? (
        <Select label="Status" {...register('status')} error={errors.status?.message}>
          {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
