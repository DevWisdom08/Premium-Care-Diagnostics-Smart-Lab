import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import api from '@/lib/api';
import Link from 'next/link';

export default function PaymentVerify() {
  const router = useRouter();
  const { reference } = router.query;
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [message, setMessage] = useState('Verifying payment...');
  const verifyCalled = useRef(false);

  useEffect(() => {
    if (!router.isReady) return;
    if (!reference) {
      setStatus('failed');
      setMessage('No payment reference provided.');
      return;
    }

    if (verifyCalled.current) return;
    verifyCalled.current = true;

    const verify = async () => {
      try {
        const response = await api.get(`/payments/verify?reference=${reference}`);
        if (response.data.status === 'success') {
          setStatus('success');
          setMessage('Payment successful! Your appointment is confirmed.');
        } else {
          setStatus('failed');
          setMessage('Payment failed or could not be verified.');
        }
      } catch (error: any) {
        console.error(error);
        setStatus('failed');
        setMessage(error.response?.data?.error || 'Payment verification failed.');
      }
    };

    verify();
  }, [router.isReady, reference]);

  return (
    <Layout>
      <div className="max-w-md mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center">
        {status === 'loading' && (
           <div className="animate-pulse flex flex-col items-center">
             <div className="h-12 w-12 bg-blue-200 rounded-full mb-4"></div>
             <h2 className="text-xl font-medium text-gray-900">{message}</h2>
           </div>
        )}

        {status === 'success' && (
          <div>
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Success!</h2>
            <p className="text-gray-500 mb-8">{message}</p>
            <Link href="/dashboard" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              Go to Dashboard
            </Link>
          </div>
        )}

        {status === 'failed' && (
          <div>
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h2>
            <p className="text-gray-500 mb-8">{message}</p>
            <Link href="/dashboard" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              Back to Dashboard
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
