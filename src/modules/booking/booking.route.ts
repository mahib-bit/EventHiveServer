import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.use(authMiddleware.auth);

router.post('/',bookingController.createBooking )
router.get('/',bookingController.getMyBooking)
router.patch('/:id/cancel',bookingController.cancelBooking )

export default router;