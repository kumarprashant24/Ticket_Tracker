import { Select } from '../ui/Select';
import { STATUS_LABELS, type TicketStatus } from '../../types/ticket';

type Props = {
  value: TicketStatus | '';
  onChange: (value: TicketStatus | '') => void;
};

export function StatusFilter({ value, onChange }: Props) {
  return (
    <Select
      label="Status"
      value={value}
      onChange={(e) => onChange(e.target.value as TicketStatus | '')}
    >
      <option value="">All statuses</option>
      {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((status) => (
        <option key={status} value={status}>
          {STATUS_LABELS[status]}
        </option>
      ))}
    </Select>
  );
}
