import { Router } from 'express';
import ticketRoutes from './ticket.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

router.use('/tickets', ticketRoutes);

export default router;
