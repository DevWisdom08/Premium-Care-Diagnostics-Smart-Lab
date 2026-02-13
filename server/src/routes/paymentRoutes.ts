import { Router } from 'express';
import { initiatePayment, verifyPayment } from '../controllers/paymentController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.post('/initiate', authenticate, initiatePayment);
router.get('/verify', verifyPayment); // Usually called by frontend redirect

export default router;
