/**
 * Authentication Service
 * Handles user authentication with Supabase
 */

import { supabaseClient } from '../config/supabaseConfig.js';

const API_BASE_URL = 'http://127.0.0.1:8001';

export const authService = {
  /**
   * Sign up new user
   * @param {Object} userData - User data (email, password, name, role)
   * @returns {Promise<Object>} User data and token
   */
  signup: async (userData) => {
    try {
      // Call backend signup endpoint
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          full_name: userData.name,
          role: userData.role, // 'admin' or 'security_man'
          organization: userData.organization || '',
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Signup failed');
      }
      
      // Store token and user data
      if (data.token) {
        supabaseClient.setToken(data.token);
      }
      
      if (data.user) {
        supabaseClient.setUser(data.user);
      }
      
      return data;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  },

  /**
   * Sign in user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data and token
   */
  signin: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      // Store token and user data
      if (data.token) {
        supabaseClient.setToken(data.token);
      }
      
      if (data.user) {
        supabaseClient.setUser(data.user);
      }
      
      return data;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  },

  /**
   * Sign out user
   */
  signout: () => {
    supabaseClient.removeToken();
    supabaseClient.removeUser();
  },

  /**
   * Get current user
   * @returns {Object|null} Current user or null
   */
  getCurrentUser: () => {
    return supabaseClient.getUser();
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated
   */
  isAuthenticated: () => {
    return !!supabaseClient.getToken() && !!supabaseClient.getUser();
  },

  /**
   * Get all users (admin only)
   * @returns {Promise<Array>} List of users
   */
  getAllUsers: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/users`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseClient.getToken()}`
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Failed to fetch users');
      }
      
      return data.users || [];
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  },

  /**
   * Get pending signup requests (admin only)
   * @returns {Promise<Array>} List of pending signup requests
   */
  getPendingSignups: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup-requests`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseClient.getToken()}`
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch requests');
      }
      
      return data.requests || [];
    } catch (error) {
      console.error('Get pending signups error:', error);
      throw error;
    }
  },

  /**
   * Approve signup request (admin only)
   * @param {string} requestId - Request ID to approve
   * @returns {Promise<Object>} Updated request
   */
  approveSignup: async (requestId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseClient.getToken()}`
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to approve request');
      }
      
      return data;
    } catch (error) {
      console.error('Approve signup error:', error);
      throw error;
    }
  },

  /**
   * Decline signup request (admin only)
   * @param {string} requestId - Request ID to decline
   * @param {string} reason - Reason for declining
   * @returns {Promise<Object>} Updated request
   */
  declineSignup: async (requestId, reason) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup-requests/${requestId}/decline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseClient.getToken()}`
        },
        body: JSON.stringify({ reason })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to decline request');
      }
      
      return data;
    } catch (error) {
      console.error('Decline signup error:', error);
      throw error;
    }
  }
};

export default authService;
