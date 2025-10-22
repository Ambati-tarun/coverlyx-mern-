import React, { useState } from 'react';
import { FiUpload, FiFile, FiCheck, FiX } from 'react-icons/fi';

const FileUploader = ({ onUploadSuccess, onUploadError }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileSelect = (file) => {
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      alert('Please select a PDF file');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.ok) {
        const result = await response.json();
        onUploadSuccess?.(result);
        setSelectedFile(null);
      } else {
        const error = await response.json();
        onUploadError?.(error);
      }
    } catch (error) {
      onUploadError?.({ error: 'Network error occurred' });
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  return (
    <div className="rounded-2xl shadow-md p-6 ring-1 ring-indigo-100 bg-gradient-to-br from-indigo-50 via-sky-50 to-purple-50">
      <h2 className="text-xl font-semibold text-indigo-800 mb-4">Upload Policy PDF</h2>
      
      {/* Drag and Drop Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive 
            ? 'border-indigo-500 bg-indigo-50' 
            : 'border-indigo-200 hover:border-indigo-300 bg-white/60'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {selectedFile ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2 text-green-600">
              <FiFile className="text-2xl" />
              <span className="font-medium">{selectedFile.name}</span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={uploadFile}
                disabled={isUploading}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white rounded-md hover:from-indigo-700 hover:to-fuchsia-700 disabled:opacity-50 flex items-center space-x-2 shadow"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <FiUpload />
                    <span>Upload</span>
                  </>
                )}
              </button>
              <button
                onClick={removeFile}
                disabled={isUploading}
                className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <FiX />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <FiUpload className="text-4xl text-indigo-500 mx-auto" />
            <div>
              <p className="text-lg font-medium text-indigo-700">Drop your PDF here</p>
              <p className="text-sm text-indigo-500">or click to browse</p>
            </div>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileInput}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="px-4 py-2 bg-gradient-to-r from-sky-600 to-cyan-600 text-white rounded-md hover:from-sky-700 hover:to-cyan-700 cursor-pointer inline-block shadow"
            >
              Choose File
            </label>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {isUploading && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-indigo-100 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
