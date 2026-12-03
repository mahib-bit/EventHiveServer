import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.use(authMiddleware.auth);

router.post('/',)
router.get('/',)
router.patch('/:id/cancel',)

export default router;