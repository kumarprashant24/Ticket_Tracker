import type { Comment } from '../../types/ticket';
import { formatDateTime } from '../../utils/date';

type Props = {
  comments: Comment[];
};

export function CommentList({ comments }: Props) {
  if (comments.length === 0) {
    return <p className="text-sm text-slate-500">No comments yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {comments.map((comment) => (
        <li key={comment.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm text-slate-800">{comment.message}</p>
          <p className="mt-2 text-xs text-slate-500">
            {comment.author.name} · {formatDateTime(comment.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
