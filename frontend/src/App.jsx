import { Routes, Route, Navigate } from 'react-router-dom';
import Intro from './Intro.jsx';
import Auth from './Auth.jsx';
import Dashboard from './Dashboard.jsx';

// HOC for protected routes
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <> {/* <--- IMPORTANT: We use a simple Fragment here, NOT a Router */}
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route path="/login" element={<Auth />} />
        
        {/* Protected route for the main application */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Redirect any unknown routes to the intro page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;