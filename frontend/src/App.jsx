import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import RebalanceModal from './components/RebalanceModal';
import Dashboard from './pages/Dashboard';
import SyllabusStudio from './pages/SyllabusStudio';
import Timetable from './pages/Timetable';
import Analytics from './pages/Analytics';

export default function App() {
  const [rebalanceOpen, setRebalanceOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-darkBg text-slate-100 selection:bg-blue-600 selection:text-white">
        <Navbar onOpenRebalance={() => setRebalanceOpen(true)} />
        
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard onOpenRebalance={() => setRebalanceOpen(true)} />} />
                <Route path="/syllabus" element={<SyllabusStudio />} />
                <Route path="/timetable" element={<Timetable onOpenRebalance={() => setRebalanceOpen(true)} />} />
                <Route path="/analytics" element={<Analytics />} />
              </Routes>
            </div>
          </main>
        </div>

        <RebalanceModal
          isOpen={rebalanceOpen}
          onClose={() => setRebalanceOpen(false)}
          onRebalanced={() => {
            // Trigger quick reload or alert
            setTimeout(() => setRebalanceOpen(false), 2000);
          }}
        />
      </div>
    </BrowserRouter>
  );
}
