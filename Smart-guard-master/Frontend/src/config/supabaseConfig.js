/**
 * Supabase Configuration
 * Initialize Supabase client with credentials
 */

const SUPABASE_URL = 'https://chjonhyjqztktxspwlkd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoam9uaHlqcXp0a3R4c3B3bGtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwOTU3MTUsImV4cCI6MjA4ODY3MTcxNX0.6b-Ii-XJAIOTdvNVO_AOc1pKhjVw5_BTW-x9TDb34UI';

// Utility function to make requests to Supabase
export const supabaseClient = {
  // Get auth token from localStorage
  getToken: () => localStorage.getItem('supabase_token'),
  
  // Set auth token to localStorage
  setToken: (token) => localStorage.setItem('supabase_token', token),
  
  // Remove auth token from localStorage
  removeToken: () => localStorage.removeItem('supabase_token'),
  
  // Get user from localStorage
  getUser: () => {
    const user = localStorage.getItem('supabase_user');
    return user ? JSON.parse(user) : null;
  },
  
  // Set user to localStorage
  setUser: (user) => localStorage.setItem('supabase_user', JSON.stringify(user)),
  
  // Remove user from localStorage
  removeUser: () => localStorage.removeItem('supabase_user'),
  
  // Make authenticated request
  request: async (path, method = 'GET', body = null) => {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
      }
    };
    
    const token = supabaseClient.getToken();
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${SUPABASE_URL}/rest/v1${path}`, options);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }
    
    return data;
  }
};

export default {
  SUPABASE_URL,
  SUPABASE_ANON_KEY
};
