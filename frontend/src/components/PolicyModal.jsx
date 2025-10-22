import React from 'react';
import { FiCopy, FiDownload, FiX } from 'react-icons/fi';

const PolicyModal = ({ policy, isOpen, onClose }) => {
  if (!isOpen || !policy) return null;

  const exportAsJSON = () => {
    const dataStr = JSON.stringify(policy, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `policy-${policy.policyNumber}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(policy, null, 2));
      // You could add a toast notification here
      alert('Policy data copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-700/40 via-pink-600/40 to-amber-500/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden ring-1 ring-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <h2 className="text-2xl font-semibold text-slate-800">
            Policy Details - {policy.policyNumber}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={copyToClipboard}
              className="px-3 py-2 text-sm bg-pink-100 text-pink-700 rounded-md hover:bg-pink-200 flex items-center space-x-2"
            >
              <FiCopy />
              <span>Copy</span>
            </button>
            <button
              onClick={exportAsJSON}
              className="px-3 py-2 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-md hover:from-purple-700 hover:to-pink-700 flex items-center space-x-2"
            >
              <FiDownload />
              <span>Export JSON</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600"
            >
              <FiX className="text-xl" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Policy Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 ring-1 ring-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">Policy Information</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-slate-600">Policy Number:</span>
                  <p className="text-sm text-slate-800 font-mono">{policy.policyNumber}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600">Customer Name:</span>
                  <p className="text-sm text-slate-800">{policy.customerName}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600">Product:</span>
                  <p className="text-sm text-slate-800">{policy.product}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600">Premium:</span>
                  <p className="text-sm text-slate-800">{policy.premium}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 ring-1 ring-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">Timestamps</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-slate-600">Created:</span>
                  <p className="text-sm text-slate-800">{formatDate(policy.createdAt)}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600">Updated:</span>
                  <p className="text-sm text-slate-800">{formatDate(policy.updatedAt)}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600">ID:</span>
                  <p className="text-sm text-slate-800 font-mono">{policy._id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Raw JSON */}
          <div className="bg-slate-900 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-white mb-3">Raw JSON Data</h3>
            <pre className="text-sm text-slate-300 overflow-x-auto">
              {JSON.stringify(policy, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyModal;
