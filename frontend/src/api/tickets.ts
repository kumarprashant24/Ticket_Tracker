import { apiClient } from './client';
import type {
  Comment,
  PaginatedTickets,
  TicketDetail,
  TicketListItem,
  TicketPriority,
  TicketStatus,
} from '../types/ticket';

type ApiSuccess<T> = { success: true; data: T };

export type ListTicketsParams = {
  search?: string;
  status?: TicketStatus | '';
  page?: number;
  limit?: number;
};

export async function fetchTickets(params: ListTicketsParams): Promise<PaginatedTickets> {
  const query: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 10,
  };
  if (params.search) query.search = params.search;
  if (params.status) query.status = params.status;

  const { data } = await apiClient.get<ApiSuccess<PaginatedTickets>>('/api/tickets', {
    params: query,
  });
  return data.data;
}

export async function fetchTicket(id: number): Promise<TicketDetail> {
  const { data } = await apiClient.get<ApiSuccess<TicketDetail>>(`/api/tickets/${id}`);
  return data.data;
}

export type CreateTicketPayload = {
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: number;
  assignedTo?: number | null;
};

export async function createTicket(payload: CreateTicketPayload): Promise<TicketListItem> {
  const { data } = await apiClient.post<ApiSuccess<TicketListItem>>('/api/tickets', payload);
  return data.data;
}

export type UpdateTicketPayload = {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  assignedTo?: number | null;
};

export async function updateTicket(
  id: number,
  payload: UpdateTicketPayload,
): Promise<TicketListItem> {
  const { data } = await apiClient.put<ApiSuccess<TicketListItem>>(`/api/tickets/${id}`, payload);
  return data.data;
}

export async function changeTicketStatus(
  id: number,
  status: TicketStatus,
): Promise<TicketListItem> {
  const { data } = await apiClient.patch<ApiSuccess<TicketListItem>>(`/api/tickets/${id}/status`, {
    status,
  });
  return data.data;
}

export async function addComment(
  ticketId: number,
  message: string,
  createdBy: number,
): Promise<Comment> {
  const { data } = await apiClient.post<ApiSuccess<Comment>>(`/api/tickets/${ticketId}/comments`, {
    message,
    createdBy,
  });
  return data.data;
}
