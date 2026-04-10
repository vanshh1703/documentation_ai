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
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-lg" />
                <h1 className="text-xl font-black text-slate-900 tracking-tight">AutoDoc</h1>
              </div>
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
