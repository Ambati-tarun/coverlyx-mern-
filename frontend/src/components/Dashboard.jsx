import React, { useEffect, useState } from 'react';
import FileUploader from './FileUploader';
import PolicyModal from './PolicyModal';
import PolicyTable from './PolicyTable';

const Dashboard = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch policies from backend
  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/policies');
      if (response.ok) {
        const data = await response.json();
        // Coerce to array in case API returns an object wrapper
        const list = Array.isArray(data) ? data : (data && Array.isArray(data.policies) ? data.policies : []);
        setPolicies(list);
        setError(null);
      } else {
        throw new Error('Failed to fetch policies');
      }
    } catch (err) {
      setError('Failed to load policies. Please check if the backend server is running.');
      console.error('Error fetching policies:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load policies on component mount
  useEffect(() => {
    fetchPolicies();
  }, []);

  // Handle successful upload
  const handleUploadSuccess = () => {
    setSuccessMessage('Policy uploaded successfully!');
    // Refresh the policies list
    fetchPolicies();
    // Clear success message after 3 seconds
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Handle upload error
  const handleUploadError = (error) => {
    setError(error.error || 'Upload failed. Please try again.');
    // Clear error after 5 seconds
    setTimeout(() => setError(''), 5000);
  };

  // Handle viewing a policy
  const handleViewPolicy = (policy) => {
    setSelectedPolicy(policy);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPolicy(null);
  };

  // Ensure we always render with an array
  const policyList = Array.isArray(policies) ? policies : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-fuchsia-50 to-amber-50">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Policy Management Dashboard</h1>
          <p className="text-white/80 mt-1">Upload policy PDFs, browse records, and export details</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Upload Section */}
        <div className="mb-8">
          <FileUploader
            onUploadSuccess={handleUploadSuccess}
            onUploadError={handleUploadError}
          />
        </div>

        {/* Policies Table */}
        <div className="mb-8">
          {loading ? (
            <div className="bg-white/80 backdrop-blur rounded-lg shadow-md p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading policies...</p>
            </div>
          ) : (
            <PolicyTable
              policies={policies}
              onViewPolicy={handleViewPolicy}
            />
          )}
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 ring-1 ring-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Policies</p>
                <p className="text-2xl font-semibold text-gray-900">{policyList.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 ring-1 ring-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unique Products</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {new Set(policyList.map(p => p.product)).size}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 ring-1 ring-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unique Customers</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {new Set(policyList.map(p => p.customerName)).size}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      <PolicyModal
        policy={selectedPolicy}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default Dashboard;
