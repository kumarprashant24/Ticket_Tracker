import { commentRepository } from '../repositories/comment.repository';
import { ticketRepository } from '../repositories/ticket.repository';
import { userRepository } from '../repositories/user.repository';
import { CommentResponse, UserSummary } from '../types/api.types';
import { AppError } from '../utils/app-error';

function mapUser(user: { id: number; name: string; email: string }): UserSummary {
  return { id: user.id, name: user.name, email: user.email };
}

export class CommentService {
  async addComment(
    ticketId: number,
    message: string,
    createdBy: number,
  ): Promise<CommentResponse> {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new AppError(404, 'NOT_FOUND', 'Ticket not found');
    }

    const user = await userRepository.findById(createdBy);
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found for createdBy');
    }

    const comment = await commentRepository.create({ ticketId, message, createdBy });
    return {
      id: comment.id,
      ticketId: comment.ticketId,
      message: comment.message,
      createdAt: comment.createdAt.toISOString(),
      author: mapUser(comment.author),
    };
  }
}

export const commentService = new CommentService();
