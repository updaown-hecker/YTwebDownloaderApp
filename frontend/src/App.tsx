import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Home from './pages/Home';
import Watch from './pages/Watch';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="watch" element={<Watch />} />
          <Route path="explore" element={<div className="p-8 text-xl font-medium">Explore (Coming Soon)</div>} />
          <Route path="subscriptions" element={<div className="p-8 text-xl font-medium">Subscriptions (Coming Soon)</div>} />
          <Route path="history" element={<div className="p-8 text-xl font-medium">History (Coming Soon)</div>} />
          <Route path="liked" element={<div className="p-8 text-xl font-medium">Liked Videos (Coming Soon)</div>} />
          <Route path="settings" element={<div className="p-8 text-xl font-medium">Settings (Coming Soon)</div>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;