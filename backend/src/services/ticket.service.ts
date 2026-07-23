import { TicketPriority, TicketStatus } from '@prisma/client';
import { ticketRepository, CreateTicketData, UpdateTicketData } from '../repositories/ticket.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/app-error';
import { canTransition } from './ticket-status.service';
import {
  CommentResponse,
  PaginatedTickets,
  TicketDetail,
  TicketListItem,
  UserSummary,
} from '../types/api.types';

function mapUser(user: { id: number; name: string; email: string }): UserSummary {
  return { id: user.id, name: user.name, email: user.email };
}

function mapListItem(ticket: {
  id: number;
  title: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
  creator: { id: number; name: string; email: string };
  assignee: { id: number; name: string; email: string } | null;
}): TicketListItem {
  return {
    id: ticket.id,
    title: ticket.title,
    priority: ticket.priority,
    status: ticket.status,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
    creator: mapUser(ticket.creator),
    assignee: ticket.assignee ? mapUser(ticket.assignee) : null,
  };
}

function mapComment(comment: {
  id: number;
  ticketId: number;
  message: string;
  createdAt: Date;
  author: { id: number; name: string; email: string };
}): CommentResponse {
  return {
    id: comment.id,
    ticketId: comment.ticketId,
    message: comment.message,
    createdAt: comment.createdAt.toISOString(),
    author: mapUser(comment.author),
  };
}

export class TicketService {
  private async assertUserExists(userId: number, field: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', `User not found for ${field}`);
    }
  }

  async createTicket(input: CreateTicketData): Promise<TicketListItem> {
    await this.assertUserExists(input.createdBy, 'createdBy');
    if (input.assignedTo != null) {
      await this.assertUserExists(input.assignedTo, 'assignedTo');
    }

    const ticket = await ticketRepository.create(input);
    return mapListItem(ticket);
  }

  async getTicket(id: number): Promise<TicketDetail> {
    const ticket = await ticketRepository.findById(id);
    if (!ticket) {
      throw new AppError(404, 'NOT_FOUND', 'Ticket not found');
    }

    return {
      ...mapListItem(ticket),
      description: ticket.description,
      comments: ticket.comments.map(mapComment),
    };
  }

  async updateTicket(id: number, data: UpdateTicketData): Promise<TicketListItem> {
    const existing = await ticketRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Ticket not found');
    }

    if (data.assignedTo != null) {
      await this.assertUserExists(data.assignedTo, 'assignedTo');
    }

    const updated = await ticketRepository.update(id, data);
    return mapListItem(updated);
  }

  async changeStatus(id: number, status: TicketStatus): Promise<TicketListItem> {
    const existing = await ticketRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Ticket not found');
    }

    if (!canTransition(existing.status, status)) {
      throw new AppError(
        400,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition from ${existing.status} to ${status}`,
      );
    }

    const updated = await ticketRepository.updateStatus(id, status);
    return mapListItem(updated);
  }

  async listTickets(params: {
    search?: string;
    status?: TicketStatus;
    page: number;
    limit: number;
  }): Promise<PaginatedTickets> {
    const { total, items } = await ticketRepository.list(params);
    const totalPages = Math.max(1, Math.ceil(total / params.limit));

    return {
      items: items.map(mapListItem),
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages,
      },
    };
  }
}

export const ticketService = new TicketService();
