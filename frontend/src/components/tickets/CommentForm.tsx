import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addComment } from '../../api/tickets';
import { getErrorMessage } from '../../api/client';
import { useCurrentUser } from '../../contexts/CurrentUserContext';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';

type Props = {
  ticketId: number;
};

export function CommentForm({ ticketId }: Props) {
  const { userId } = useCurrentUser();
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => addComment(ticketId, message.trim(), userId),
    onSuccess: () => {
      setMessage('');
      setError(undefined);
      void queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!message.trim()) {
          setError('Message is required');
          return;
        }
        mutation.mutate();
      }}
    >
      <Textarea
        label="Add comment"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={error}
      />
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Posting…' : 'Post comment'}
      </Button>
    </form>
  );
}
