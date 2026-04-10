import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, ListOrdered, Save } from 'lucide-react';
import ManualViewer from '../components/ManualViewer';

const ViewerPage = () => {
  const { id } = useParams();
  const [manual, setManual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchManual = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/manual/${id}`);
        setManual(response.data);
      } catch (err) {
        console.error(err);
        setError('Manual not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };

    fetchManual();
  }, [id]);

  const handleUpdateManual = (updatedSteps) => {
    setManual(prev => ({ ...prev, steps: updatedSteps }));
  };

  const handleTitleChange = (newTitle) => {
    setManual(prev => ({ ...prev, title: newTitle }));
  };

  const saveChanges = async () => {
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/manual/${id}`, manual);
      alert('Changes saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const exportToPdf = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        <p className="mt-4 text-slate-500 font-medium">Synthesizing manual...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center">
        <div className="bg-red-50 p-6 rounded-xl border border-red-100">
          <p className="text-red-700 font-medium mb-4">{error}</p>
          <Link to="/" className="btn-primary inline-flex">
            <ChevronLeft size={20} />
            Back to Upload
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div>
          <Link to="/" className="text-sm font-bold text-slate-400 hover:text-slate-900 flex items-center gap-1 mb-2 uppercase tracking-widest no-print">
            <ChevronLeft size={16} />
            New Upload
          </Link>
          <h2 
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => handleTitleChange(e.target.innerText)}
            className="text-3xl font-black text-slate-900 tracking-tight focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-2 -ml-2"
          >
            {manual.title}
          </h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Ref ID: {id}</p>
        </div>

        <div className="flex items-center gap-3 no-print">
          <button 
            onClick={saveChanges}
            disabled={saving}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
              saving ? 'bg-slate-100 text-slate-400' : 'bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-200'
            }`}
          >
            {saving ? 'Saving...' : <><Save size={16} /> Save Changes</>}
          </button>

          <div className="bg-slate-200/50 p-1.5 rounded-2xl flex border border-slate-100">
            <button 
              onClick={exportToPdf}
              className="px-8 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-slate-600 hover:bg-white hover:text-slate-900"
            >
              Export PDF
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
        {/* 🚀 STICKY & SCROLLABLE TABLE OF CONTENTS */}
        <div className="lg:col-span-1 sticky top-8 max-h-[calc(100vh-64px)] overflow-hidden flex flex-col bg-white rounded-3xl border border-slate-100 p-8 shadow-sm no-print">
          <div className="flex items-center gap-2 mb-6 text-slate-400">
            <ListOrdered size={16} />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Table of Contents</h3>
          </div>
          
          <ul className="space-y-1 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-slate-200">
            {manual.steps.map((step, idx) => (
              <li key={idx}>
                <a 
                  href={`#step-${idx}`}
                  className="group flex items-start gap-4 py-3 px-4 rounded-xl hover:bg-slate-50 transition-all"
                >
                  <span className="shrink-0 w-6 h-6 bg-slate-100 text-[10px] flex items-center justify-center rounded-lg font-black group-hover:bg-slate-900 group-hover:text-white transition-colors">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors truncate">
                    {step.title}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3" id="manual-content">
          <ManualViewer steps={manual.steps} onUpdate={handleUpdateManual} />
        </div>
      </div>
    </div>
  );
};

export default ViewerPage;
