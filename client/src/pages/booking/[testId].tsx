import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface Test {
  id: string;
  name: string;
  price: string;
}

export default function BookingPage() {
  const router = useRouter();
  const { testId } = router.query;
  const { isAuthenticated } = useAuth();
  
  const [test, setTest] = useState<Test | null>(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!router.isReady) return;
    if (!testId) return;

    const fetchTest = async () => {
      try {
        const response = await api.get(`/tests/${testId}`);
        setTest(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load test details');
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [router.isReady, testId]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!test || !date) return;
    setSubmitting(true);
    setError('');

    try {
      // 1. Create Appointment
      const appointmentRes = await api.post('/appointments', {
        testId: test.id,
        date: date,
      });
      const appointmentId = appointmentRes.data.id;

      // 2. Initiate Payment
      const paymentRes = await api.post('/payments/initiate', {
        appointmentId,
      });

      // 3. Redirect to Paystack
      window.location.href = paymentRes.data.authorization_url;

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="p-8 text-center">Loading...</div></Layout>;
  if (!test) return <Layout><div className="p-8 text-center text-red-500">Test not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Book Appointment</h1>
        
        <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Test Details</h3>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200">
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Name</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{test.name}</dd>
              </div>
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Price</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">${Number(test.price).toFixed(2)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <form onSubmit={handleBooking} className="space-y-6 bg-white p-6 shadow rounded-lg">
           {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">{error}</h3>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
              Select Date and Time
            </label>
            <div className="mt-1">
              <input
                type="datetime-local"
                name="date"
                id="date"
                required
                className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end">
             <button
              type="button"
              onClick={() => router.back()}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 mr-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {submitting ? 'Processing...' : 'Pay & Confirm'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
