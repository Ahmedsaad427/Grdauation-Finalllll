/**
 * Protected Route Component
 * Protects routes from unauthorized access
 */

import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

function ProtectedRoute({ element }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  return element;
}

export default ProtectedRoute;
