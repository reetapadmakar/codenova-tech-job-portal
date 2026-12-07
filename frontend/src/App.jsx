import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import JobBoard from './pages/JobBoard';
import PostJob from './pages/PostJob';

function App() {
  return (
    <Router>
      <div className="app">
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<JobBoard />} />
          <Route path="/post" element={<PostJob />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
