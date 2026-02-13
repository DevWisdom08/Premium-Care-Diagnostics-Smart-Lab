import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { initializeTransaction, verifyTransaction } from '../services/paystackService';
import { sendEmail } from '../services/emailService';

const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { appointmentId } = req.body;
    
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { user: true, test: true }
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.status === 'CONFIRMED' || appointment.status === 'COMPLETED') {
        return res.status(400).json({ error: 'Appointment already paid/confirmed' });
    }

    const amount = Number(appointment.test.price);
    const email = appointment.user.email;
    const callbackUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment/verify`;

    const paystackData = await initializeTransaction(email, amount, callbackUrl, {
      appointment_id: appointmentId,
    });

    // Create or Update Payment record
    await prisma.payment.upsert({
      where: { appointmentId },
      update: { reference: paystackData.reference, status: 'PENDING' },
      create: {
        appointmentId,
        amount,
        reference: paystackData.reference,
        status: 'PENDING',
      },
    });

    res.json({ authorization_url: paystackData.authorization_url, reference: paystackData.reference });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
};

const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { reference } = req.query;

    if (!reference || typeof reference !== 'string') {
      return res.status(400).json({ error: 'Transaction reference is required' });
    }

    const transactionData = await verifyTransaction(reference);

    if (transactionData.status === 'success') {
      const payment = await prisma.payment.findUnique({ where: { reference } });
      
      if (!payment) {
          return res.status(404).json({ error: 'Payment record not found' });
      }

      if (payment.status === 'SUCCESS') {
          return res.json({ message: 'Payment already verified', status: 'success' });
      }

      // Update Payment and Appointment
      const updatedPayment = await prisma.payment.update({
        where: { reference },
        data: { status: 'SUCCESS' },
      });

      const updatedAppointment = await prisma.appointment.update({
        where: { id: payment.appointmentId },
        data: { status: 'CONFIRMED' },
        include: { user: true, test: true },
      });

      // Send Confirmation Email
      await sendEmail(
        updatedAppointment.user.email,
        'Appointment Confirmation - Premium Care Diagnostics',
        `Dear ${updatedAppointment.user.name},\n\nYour appointment for ${updatedAppointment.test.name} on ${new Date(updatedAppointment.date).toLocaleString()} has been confirmed.\n\nThank you for choosing us.`
      );

      return res.json({ message: 'Payment successful', status: 'success', appointment: updatedAppointment });
    } else {
       await prisma.payment.update({
        where: { reference },
        data: { status: 'FAILED' },
      });
      return res.status(400).json({ error: 'Payment verification failed', status: 'failed' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

export { initiatePayment, verifyPayment };
