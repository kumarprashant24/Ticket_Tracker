import { Router } from 'express';
import { ticketController } from '../controllers/ticket.controller';
import { validate } from '../middlewares/validate.middleware';
import {
  changeStatusSchema,
  createCommentSchema,
  createTicketSchema,
  listTicketsQuerySchema,
  ticketIdParamSchema,
  updateTicketSchema,
} from '../validators/ticket.validators';

const router = Router();

router.post('/', validate(createTicketSchema, 'body'), ticketController.create);
router.get('/', validate(listTicketsQuerySchema, 'query'), ticketController.list);
router.get('/:id', validate(ticketIdParamSchema, 'params'), ticketController.getById);
router.put(
  '/:id',
  validate(ticketIdParamSchema, 'params'),
  validate(updateTicketSchema, 'body'),
  ticketController.update,
);
router.patch(
  '/:id/status',
  validate(ticketIdParamSchema, 'params'),
  validate(changeStatusSchema, 'body'),
  ticketController.changeStatus,
);
router.post(
  '/:id/comments',
  validate(ticketIdParamSchema, 'params'),
  validate(createCommentSchema, 'body'),
  ticketController.addComment,
);

export default router;
