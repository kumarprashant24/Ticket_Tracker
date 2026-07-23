import { TicketPriority, TicketStatus } from '@prisma/client';

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiErrorBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ path: string; message: string }>;
  };
};

export type UserSummary = {
  id: number;
  name: string;
  email: string;
};

export type CommentResponse = {
  id: number;
  ticketId: number;
  message: string;
  createdAt: string;
  author: UserSummary;
};

export type TicketListItem = {
  id: number;
  title: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  assignee: UserSummary | null;
  creator: UserSummary;
};

export type TicketDetail = TicketListItem & {
  description: string;
  comments: CommentResponse[];
};

export type PaginatedTickets = {
  items: TicketListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
