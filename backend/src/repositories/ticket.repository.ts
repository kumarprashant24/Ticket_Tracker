import { Prisma, TicketPriority, TicketStatus } from '@prisma/client';
import { prisma } from '../database/prisma';

const userSelect = {
  id: true,
  name: true,
  email: true,
} satisfies Prisma.UserSelect;

const listInclude = {
  creator: { select: userSelect },
  assignee: { select: userSelect },
} satisfies Prisma.TicketInclude;

const detailInclude = {
  ...listInclude,
  comments: {
    orderBy: { createdAt: 'asc' as const },
    include: {
      author: { select: userSelect },
    },
  },
} satisfies Prisma.TicketInclude;

export type CreateTicketData = {
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: number;
  assignedTo?: number | null;
};

export type UpdateTicketData = {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  assignedTo?: number | null;
};

export type ListTicketsParams = {
  search?: string;
  status?: TicketStatus;
  page: number;
  limit: number;
};

export class TicketRepository {
  async create(data: CreateTicketData) {
    return prisma.ticket.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        createdBy: data.createdBy,
        assignedTo: data.assignedTo ?? null,
      },
      include: listInclude,
    });
  }

  async findById(id: number) {
    return prisma.ticket.findUnique({
      where: { id },
      include: detailInclude,
    });
  }

  async update(id: number, data: UpdateTicketData) {
    return prisma.ticket.update({
      where: { id },
      data,
      include: listInclude,
    });
  }

  async updateStatus(id: number, status: TicketStatus) {
    return prisma.ticket.update({
      where: { id },
      data: { status },
      include: listInclude,
    });
  }

  async list(params: ListTicketsParams) {
    const where: Prisma.TicketWhereInput = {};

    if (params.status) {
      where.status = params.status;
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search } },
        { description: { contains: params.search } },
      ];
    }

    const skip = (params.page - 1) * params.limit;

    const [total, items] = await Promise.all([
      prisma.ticket.count({ where }),
      prisma.ticket.findMany({
        where,
        include: listInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
    ]);

    return { total, items };
  }
}

export const ticketRepository = new TicketRepository();
