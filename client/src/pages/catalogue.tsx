import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import api from '@/lib/api';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Test {
  id: string;
  name: string;
  price: string;
  preparation?: string;
  turnaroundTime?: string;
}

export default function Catalogue() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await api.get('/tests');
        setTests(response.data);
      } catch (error) {
        console.error('Failed to fetch tests', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  return (
    <Layout>
      <div className="py-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Test Catalogue</h1>
        
        {loading ? (
          <div className="text-center py-10">Loading tests...</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => (
              <div key={test.id} className="bg-white overflow-hidden shadow rounded-lg flex flex-col">
                <div className="px-4 py-5 sm:p-6 flex-grow">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">{test.name}</h3>
                  <div className="mt-2 max-w-xl text-sm text-gray-500">
                    <p>Price: ${Number(test.price).toFixed(2)}</p>
                    {test.turnaroundTime && <p>Turnaround: {test.turnaroundTime}</p>}
                    {test.preparation && <p className="mt-2 italic">Prep: {test.preparation}</p>}
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-4 sm:px-6">
                  {isAuthenticated ? (
                    <Link
                      href={`/booking/${test.id}`}
                      className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Book Now
                    </Link>
                  ) : (
                    <Link
                      href="/login"
                      className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Login to Book
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
