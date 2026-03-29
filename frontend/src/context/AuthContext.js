import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mv_token');
    const savedUser = localStorage.getItem('mv_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      fetchMe(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchMe = async () => {
    try {
      const { data } = await API.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('mv_user', JSON.stringify(data.user));
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('mv_token', data.token);
    localStorage.setItem('mv_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (username, email, password, channelName) => {
    const { data } = await API.post('/auth/register', { username, email, password, channelName });
    localStorage.setItem('mv_token', data.token);
    localStorage.setItem('mv_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('mv_token');
    localStorage.removeItem('mv_user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    const { data } = await API.put('/auth/update-profile', profileData);
    setUser(data.user);
    localStorage.setItem('mv_user', JSON.stringify(data.user));
    return data;
  };

  const deleteAccount = async () => {
    await API.delete('/auth/delete-account');
    localStorage.removeItem('mv_token');
    localStorage.removeItem('mv_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount, fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
};
