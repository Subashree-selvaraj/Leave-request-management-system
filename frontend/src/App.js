import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import AdminLogin from './components/AdminLogin';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import AdminLeaves from './components/AdminLeaves';
import LeaveApplication from './components/LeaveApplication';
import LeaveHistory from './components/LeaveHistory';
import Navbar from './components/Navbar';
import AdminNavbar from './components/AdminNavbar';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userData.token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <Router>
      <div className="App">
        {user && (user.role === 'admin' ? 
          <AdminNavbar user={user} logout={logout} /> : 
          <Navbar user={user} logout={logout} />
        )}
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={!user ? <Login login={login} /> : 
              user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />
            } 
          />
          <Route 
            path="/register" 
            element={!user ? <Register login={login} /> : 
              user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />
            } 
          />
          <Route 
            path="/admin-login" 
            element={!user ? <AdminLogin login={login} /> : 
              user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />
            } 
          />
          
          {/* Employee Routes */}
          <Route 
            path="/dashboard" 
            element={user && user.role === 'employee' ? <Dashboard user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/apply-leave" 
            element={user && user.role === 'employee' ? <LeaveApplication user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/leave-history" 
            element={user && user.role === 'employee' ? <LeaveHistory user={user} /> : <Navigate to="/login" />} 
          />
          
          {/* Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={user && user.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/admin-login" />} 
          />
          <Route 
            path="/admin/leaves" 
            element={user && user.role === 'admin' ? <AdminLeaves user={user} /> : <Navigate to="/admin-login" />} 
          />
          <Route 
            path="/admin/employees" 
            element={user && user.role === 'admin' ? <div>Employees Management - Coming Soon</div> : <Navigate to="/admin-login" />} 
          />
          
          {/* Default Route */}
          <Route 
            path="/" 
            element={<Navigate to={user ? (user.role === 'admin' ? "/admin/dashboard" : "/dashboard") : "/login"} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;