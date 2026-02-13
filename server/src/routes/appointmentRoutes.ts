import { Router } from 'express';
import { getAppointments, createAppointment, updateAppointmentStatus, uploadResult } from '../controllers/appointmentController';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import upload from '../utils/multer';

const router = Router();

router.get('/', authenticate, getAppointments);
router.post('/', authenticate, createAppointment);
router.patch('/:id/status', authenticate, authorize(['ADMIN', 'STAFF']), updateAppointmentStatus);
router.post('/:id/result', authenticate, authorize(['ADMIN', 'STAFF']), upload.single('file'), uploadResult);

export default router;
