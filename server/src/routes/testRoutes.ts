import { Router } from 'express';
import { getTests, createTest, updateTest, deleteTest } from '../controllers/testController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', getTests);
router.post('/', authenticate, authorize(['ADMIN']), createTest);
router.put('/:id', authenticate, authorize(['ADMIN']), updateTest);
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteTest);

export default router;
