import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await axios.post('http://localhost:5000/upload', formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });

      if (response.data.success) {
        navigate(`/view/${response.data.manualId}`);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to upload and process PDF. Make sure the backend and python service are running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-4">
          Transform PDFs into Interactive Manuals
        </h2>
        <p className="text-lg text-slate-600">
          Upload your documentation PDF and our rule-based engine will extract steps and images for you.
        </p>
      </div>

      <div className="card">
        <div 
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
            file ? 'border-brand-500 bg-brand-50' : 'border-slate-300 hover:border-brand-400'
          }`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile && droppedFile.type === 'application/pdf') {
              setFile(droppedFile);
              setError('');
            }
          }}
        >
          <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            accept=".pdf" 
            onChange={handleFileChange}
          />
          
          <div className="flex flex-col items-center gap-4">
            {file ? (
              <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center text-brand-600">
                <FileText size={32} />
              </div>
            ) : (
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                <Upload size={32} />
              </div>
            )}
            
            <div>
              <p className="text-lg font-semibold text-slate-900">
                {file ? file.name : 'Click to upload or drag & drop'}
              </p>
              <p className="text-sm text-slate-500">
                Only PDF files are supported
              </p>
            </div>
            
            {!file && (
              <label htmlFor="file-upload" className="btn-primary cursor-pointer mt-2">
                Select File
              </label>
            )}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3 text-red-700"
            >
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex justify-center">
          <button 
            onClick={handleUpload}
            disabled={!file || loading}
            className="btn-primary w-full sm:w-auto min-w-[200px]"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Processing... {uploadProgress}%
              </>
            ) : (
              <>
                Generate Manual
                <CheckCircle size={20} />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: 'Text Extraction', desc: 'Precise extraction of textual content using PyMuPDF.' },
          { title: 'Rule-based Logic', desc: 'Deterministic step detection without AI hallucinations.' },
          { title: 'Image Mapping', desc: 'Sequential correlation between diagrams and instructions.' }
        ].map((feat, i) => (
          <div key={i} className="text-center">
            <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center text-brand-600 mx-auto mb-4 font-bold">
              {i + 1}
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{feat.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UploadPage;
