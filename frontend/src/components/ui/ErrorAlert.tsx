import { Button } from './Button';

type Props = {
  title: string;
  message?: string;
  onRetry?: () => void;
};

export function ErrorAlert({ title, message, onRetry }: Props) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900" role="alert">
      <p className="font-medium">{title}</p>
      {message ? <p className="mt-1 text-sm">{message}</p> : null}
      {onRetry ? (
        <Button variant="secondary" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
