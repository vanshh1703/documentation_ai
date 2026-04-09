import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, Download, ExternalLink, FileJson, Layout, ListOrdered } from 'lucide-react';
import ManualViewer from '../components/ManualViewer';

const ViewerPage = () => {
  const { id } = useParams();
  const [manual, setManual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('steps'); // 'steps' or 'html'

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
          <Link to="/" className="text-sm font-bold text-slate-400 hover:text-slate-900 flex items-center gap-1 mb-2 uppercase tracking-widest">
            <ChevronLeft size={16} />
            New Upload
          </Link>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">{manual.title}</h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Ref ID: {id}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-200/50 p-1.5 rounded-2xl flex border border-slate-100">
            <button 
              onClick={() => setViewMode('steps')}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                viewMode === 'steps' ? 'bg-white shadow-xl shadow-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Workflow
            </button>
            <button 
              onClick={() => setViewMode('html')}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                viewMode === 'html' ? 'bg-white shadow-xl shadow-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Export HTML
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
        {/* 🚀 STICKY & SCROLLABLE TABLE OF CONTENTS */}
        <div className="lg:col-span-1 sticky top-8 max-h-[calc(100vh-64px)] overflow-hidden flex flex-col bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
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
        <div className="lg:col-span-3">
          {viewMode === 'steps' ? (
            <ManualViewer steps={manual.steps} />
          ) : (
            <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-8 pb-8 border-b border-slate-50">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Manual HTML Export</h3>
                <button 
                  onClick={() => {
                    const blob = new Blob([manual.html], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'manual_workflow.html';
                    a.click();
                  }}
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2"
                >
                  <Download size={16} /> Download File
                </button>
              </div>
              
              <div className="mt-8">
                 <div 
                    className="prose prose-slate max-w-none manual-render bg-slate-50/50 p-12 rounded-[32px] border border-slate-50"
                    dangerouslySetInnerHTML={{ __html: manual.html }}
                 />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewerPage;
