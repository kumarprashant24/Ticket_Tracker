import type { TicketStatus } from '../types/ticket';

const ALLOWED: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['RESOLVED', 'CANCELLED'],
  RESOLVED: ['CLOSED'],
  CLOSED: [],
  CANCELLED: [],
};

export function getAllowedNextStatuses(from: TicketStatus): TicketStatus[] {
  return ALLOWED[from];
}
