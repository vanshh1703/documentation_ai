import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import ViewerPage from './pages/ViewerPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold">
                  A
                </div>
                <h1 className="text-xl font-bold text-slate-900">AutoDoc</h1>
              </div>
              <nav className="flex gap-4">
                <span className="text-sm text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-full">
                  No LLM Version
                </span>
              </nav>
            </div>
          </div>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<UploadPage />} />
            <Route path="/view/:id" element={<ViewerPage />} />
          </Routes>
        </main>

        <footer className="py-8 text-center text-slate-400 text-sm">
          <p>© 2026 Auto Documentation Generator - Powered by PyMuPDF & Express</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
