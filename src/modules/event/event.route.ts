import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { eventController } from './event.controller';
import { authController } from '../auth/auth.controller';

const router = Router();

router.post('/', authMiddleware.auth, authMiddleware.authorize('organizer'), eventController.createEvent)

router.get('/:id',eventController.getSingleEvent)
router.get('/',eventController.getAllEvents)

router.patch('/:id', authMiddleware.auth, authMiddleware.authorize('organizer'), eventController.updateEvent)

router.delete('/:id',authMiddleware.auth,authMiddleware.authorize('organizer'),eventController.deleteEvent)

export default router;