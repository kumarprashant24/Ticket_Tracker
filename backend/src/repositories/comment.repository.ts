import { prisma } from '../database/prisma';

export class CommentRepository {
  async create(data: { ticketId: number; message: string; createdBy: number }) {
    return prisma.comment.create({
      data,
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}

export const commentRepository = new CommentRepository();
