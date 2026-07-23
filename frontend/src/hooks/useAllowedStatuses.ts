import { getAllowedNextStatuses } from '../utils/status';
import type { TicketStatus } from '../types/ticket';

export function useAllowedStatuses(current: TicketStatus): TicketStatus[] {
  return getAllowedNextStatuses(current);
}
