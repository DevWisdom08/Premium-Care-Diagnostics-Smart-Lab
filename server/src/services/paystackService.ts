import axios from 'axios';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

const paystack = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
});

export const initializeTransaction = async (email: string, amount: number, callbackUrl: string, metadata: any = {}) => {
  try {
    // Amount is in kobo
    const response = await paystack.post('/transaction/initialize', {
      email,
      amount: amount * 100,
      callback_url: callbackUrl,
      metadata,
    });
    return response.data.data;
  } catch (error) {
    console.error('Paystack initialization error:', error);
    throw new Error('Payment initialization failed');
  }
};

export const verifyTransaction = async (reference: string) => {
  try {
    const response = await paystack.get(`/transaction/verify/${reference}`);
    return response.data.data;
  } catch (error) {
    console.error('Paystack verification error:', error);
    throw new Error('Payment verification failed');
  }
};
