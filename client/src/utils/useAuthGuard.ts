// src/hooks/useAuthGuard.ts
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const useAuthGuard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const studentId  = localStorage.getItem('studentId');

    if (!isLoggedIn || !studentId) {
      navigate('/');
      return;
    }

    api.get(`/student/${studentId}`)
      .catch((err) => {
        // Only invalidate session for explicit 404 (account deleted)
        // Ignore network errors, proxy issues, etc.
        if (err?.response?.status === 404) {
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('studentId');
          navigate('/');
        }
      });
  }, [navigate]);
};

export default useAuthGuard;