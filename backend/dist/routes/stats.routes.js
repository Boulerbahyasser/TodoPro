import { Router } from 'express';
import { getStats } from '../controllers/stats.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
const router = Router();
router.get('/overview', authMiddleware, getStats);
export default router;
//# sourceMappingURL=stats.routes.js.map