import { Request, Response } from 'express';
import { commentService } from '../services/comment.service';
import { ticketService } from '../services/ticket.service';
import { ApiSuccess } from '../types/api.types';

export class TicketController {
  create = async (req: Request, res: Response) => {
    const ticket = await ticketService.createTicket(req.body);
    const body: ApiSuccess<typeof ticket> = { success: true, data: ticket };
    res.status(201).json(body);
  };

  list = async (req: Request, res: Response) => {
    const data = await ticketService.listTickets(req.query as never);
    const body: ApiSuccess<typeof data> = { success: true, data };
    res.status(200).json(body);
  };

  getById = async (req: Request, res: Response) => {
    const ticket = await ticketService.getTicket(req.params.id as unknown as number);
    const body: ApiSuccess<typeof ticket> = { success: true, data: ticket };
    res.status(200).json(body);
  };

  update = async (req: Request, res: Response) => {
    const ticket = await ticketService.updateTicket(
      req.params.id as unknown as number,
      req.body,
    );
    const body: ApiSuccess<typeof ticket> = { success: true, data: ticket };
    res.status(200).json(body);
  };

  changeStatus = async (req: Request, res: Response) => {
    const ticket = await ticketService.changeStatus(
      req.params.id as unknown as number,
      req.body.status,
    );
    const body: ApiSuccess<typeof ticket> = { success: true, data: ticket };
    res.status(200).json(body);
  };

  addComment = async (req: Request, res: Response) => {
    const comment = await commentService.addComment(
      req.params.id as unknown as number,
      req.body.message,
      req.body.createdBy,
    );
    const body: ApiSuccess<typeof comment> = { success: true, data: comment };
    res.status(201).json(body);
  };
}

export const ticketController = new TicketController();
