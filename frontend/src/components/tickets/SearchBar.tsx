import { Input } from '../ui/Input';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function SearchBar({ value, onChange }: Props) {
  return (
    <Input
      placeholder="Search tickets…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search tickets"
    />
  );
}
