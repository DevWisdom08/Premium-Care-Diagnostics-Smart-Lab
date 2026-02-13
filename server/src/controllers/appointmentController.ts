import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { sendEmail } from '../services/emailService';
import { logAudit } from '../services/auditService';
import upload from '../utils/multer';

const getAppointments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    
    let whereClause = {};
    if (role === 'PATIENT') {
      whereClause = { userId };
    }

    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      include: {
        test: true,
        user: {
          select: { name: true, email: true }
        },
        result: true // Include result
      },
      orderBy: {
        date: 'desc'
      }
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

const createAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { testId, date } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId,
        testId,
        date: new Date(date),
      },
    });

    await logAudit('CREATE_APPOINTMENT', userId, `Appointment created for test: ${testId}`);

    res.status(201).json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
};

const updateAppointmentStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        // @ts-ignore
        const userId = req.user?.userId;

        const appointment = await prisma.appointment.update({
            where: { id },
            data: { status }
        });

        await logAudit('UPDATE_APPOINTMENT_STATUS', userId || 'SYSTEM', `Appointment ${id} status updated to ${status}`);

        res.json(appointment);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update appointment' });
    }
}

const uploadResult = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const file = req.file;
    // @ts-ignore
    const userId = req.user?.userId;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { user: true, test: true }
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const fileUrl = `${process.env.API_URL || 'http://localhost:5001'}/uploads/${file.filename}`;

    const result = await prisma.result.create({
      data: {
        appointmentId: id,
        fileUrl: fileUrl,
      },
    });

    // Update appointment status to COMPLETED
    await prisma.appointment.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });
    
    await logAudit('UPLOAD_RESULT', userId || 'SYSTEM', `Result uploaded for appointment ${id}`);

    // Send email
    await sendEmail(
      appointment.user.email,
      'Test Results Available - Premium Care Diagnostics',
      `Dear ${appointment.user.name},\n\nYour results for ${appointment.test.name} are now available. Please login to your dashboard to view/download them.\n\nBest regards,\nPremium Care Diagnostics`
    );

    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to upload result' });
  }
};

export { getAppointments, createAppointment, updateAppointmentStatus, uploadResult };
