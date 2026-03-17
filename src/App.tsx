import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { HealthPage } from './pages/HealthPage';
import { ChatPage } from './pages/ChatPage';
import { EvalsPage } from './pages/EvalsPage';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Section 7 - Navigation Map */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/health/:repoId" element={<HealthPage />} />
        <Route path="/chat/:repoId" element={<ChatPage />} />
        <Route path="/evals/:repoId" element={<EvalsPage />} />
      </Routes>
    </Router>
  );
};

export default App;
