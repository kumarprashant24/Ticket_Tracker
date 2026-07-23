import { TicketPriority, TicketStatus } from '@prisma/client';
import { z } from 'zod';

export const ticketPrioritySchema = z.nativeEnum(TicketPriority);
export const ticketStatusSchema = z.nativeEnum(TicketStatus);

export const createTicketSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().min(1, 'Description is required'),
  priority: ticketPrioritySchema,
  status: ticketStatusSchema,
  createdBy: z.coerce.number().int().positive(),
  assignedTo: z.coerce.number().int().positive().optional().nullable(),
});

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).optional(),
    priority: ticketPrioritySchema.optional(),
    assignedTo: z.coerce.number().int().positive().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required to update',
  });

export const changeStatusSchema = z.object({
  status: ticketStatusSchema,
});

export const createCommentSchema = z.object({
  message: z.string().trim().min(1, 'Message is required'),
  createdBy: z.coerce.number().int().positive(),
});

export const listTicketsQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: ticketStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const ticketIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
