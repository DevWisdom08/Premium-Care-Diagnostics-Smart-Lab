import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'appointments' | 'tests'>('appointments');
  
  // Data States
  const [appointments, setAppointments] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Test Modal State
  const [showTestModal, setShowTestModal] = useState(false);
  const [testForm, setTestForm] = useState({ name: '', price: '', preparation: '', turnaroundTime: '' });
  const [submittingTest, setSubmittingTest] = useState(false);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (activeTab === 'appointments') fetchAppointments();
    if (activeTab === 'tests') fetchTests();
  }, [activeTab]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tests');
      setTests(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointmentId || !file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post(`/appointments/${selectedAppointmentId}/result`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert('Result uploaded successfully');
      setShowUploadModal(false);
      setFile(null);
      fetchAppointments();
    } catch (error) {
      console.error(error);
      alert('Failed to upload result');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingTest(true);
    try {
      await api.post('/tests', { ...testForm, price: parseFloat(testForm.price) });
      alert('Test created successfully');
      setShowTestModal(false);
      setTestForm({ name: '', price: '', preparation: '', turnaroundTime: '' });
      fetchTests();
    } catch (error) {
      console.error(error);
      alert('Failed to create test');
    } finally {
      setSubmittingTest(false);
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test?')) return;
    try {
      await api.delete(`/tests/${id}`);
      fetchTests();
    } catch (error) {
      console.error(error);
      alert('Failed to delete test');
    }
  };

  if (isLoading || !user) return <div className="p-8 text-center">Loading...</div>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`${activeTab === 'appointments' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Appointments
            </button>
            <button
              onClick={() => setActiveTab('tests')}
              className={`${activeTab === 'tests' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Manage Tests
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'appointments' && (
          <div className="flex flex-col">
            <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {appointments.map((appt) => (
                        <tr key={appt.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{appt.user.name}</div>
                            <div className="text-sm text-gray-500">{appt.user.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{appt.test.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(appt.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' : 
                                appt.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
                                appt.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                              {appt.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            {appt.status === 'CONFIRMED' && (
                              <button
                                onClick={() => { setSelectedAppointmentId(appt.id); setShowUploadModal(true); }}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                Upload Result
                              </button>
                            )}
                            {appt.result && (
                              <a href={appt.result.fileUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">
                                View Result
                              </a>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tests' && (
          <div>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowTestModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Add New Test
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tests.map((test) => (
                <div key={test.id} className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900">{test.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">Price: ${test.price}</p>
                  <p className="mt-1 text-sm text-gray-500">Prep: {test.preparation}</p>
                  <div className="mt-4 flex justify-end space-x-2">
                    <button onClick={() => handleDeleteTest(test.id)} className="text-red-600 hover:text-red-900">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleUploadResult}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Upload Result PDF</h3>
                    <div className="mt-4">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                        required
                        className="w-full border border-gray-300 rounded p-2"
                      />
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      disabled={uploading}
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Test Modal */}
        {showTestModal && (
          <div className="fixed z-10 inset-0 overflow-y-auto">
             <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
               <div className="fixed inset-0 transition-opacity">
                 <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
               </div>
               <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                 <form onSubmit={handleCreateTest}>
                   <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                     <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Test</h3>
                     <div className="space-y-4">
                       <input
                         type="text"
                         placeholder="Test Name"
                         value={testForm.name}
                         onChange={(e) => setTestForm({...testForm, name: e.target.value})}
                         required
                         className="w-full border border-gray-300 rounded p-2"
                       />
                       <input
                         type="number"
                         placeholder="Price"
                         value={testForm.price}
                         onChange={(e) => setTestForm({...testForm, price: e.target.value})}
                         required
                         className="w-full border border-gray-300 rounded p-2"
                       />
                       <input
                         type="text"
                         placeholder="Preparation (Optional)"
                         value={testForm.preparation}
                         onChange={(e) => setTestForm({...testForm, preparation: e.target.value})}
                         className="w-full border border-gray-300 rounded p-2"
                       />
                        <input
                         type="text"
                         placeholder="Turnaround Time (Optional)"
                         value={testForm.turnaroundTime}
                         onChange={(e) => setTestForm({...testForm, turnaroundTime: e.target.value})}
                         className="w-full border border-gray-300 rounded p-2"
                       />
                     </div>
                   </div>
                   <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                     <button type="submit" disabled={submittingTest} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm">
                       Save
                     </button>
                     <button type="button" onClick={() => setShowTestModal(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                       Cancel
                     </button>
                   </div>
                 </form>
               </div>
             </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
