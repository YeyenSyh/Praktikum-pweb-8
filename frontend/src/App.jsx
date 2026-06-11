import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Siswa from './pages/Siswa';
import Buku from './pages/Buku';
import Layout from './components/Layout';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? 
            <Navigate to="/dashboard" replace /> : 
            <Login />
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated ? 
            <Layout user={user} onLogout={handleLogout}>
              <Dashboard />
            </Layout> : 
            <Navigate to="/login" replace />
          } 
        />
        
        <Route 
          path="/siswa" 
          element={
            isAuthenticated ? 
            <Layout user={user} onLogout={handleLogout}>
              <Siswa />
            </Layout> : 
            <Navigate to="/login" replace />
          } 
        />
        
        <Route 
          path="/buku" 
          element={
            isAuthenticated ? 
            <Layout user={user} onLogout={handleLogout}>
              <Buku />
            </Layout> : 
            <Navigate to="/login" replace />
          } 
        />
        
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
