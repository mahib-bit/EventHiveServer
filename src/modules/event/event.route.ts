import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { eventController } from './event.controller';

const router = Router();

router.post('/', authMiddleware.auth, authMiddleware.authorize('organizer'), eventController.createEvent)

export default router;