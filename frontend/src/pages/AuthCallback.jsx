import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

const AuthCallback = () => {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double processing in React StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        // Extract session_id from URL fragment
        const hash = window.location.hash;
        const params = new URLSearchParams(hash.substring(1));
        const sessionId = params.get('session_id');

        if (!sessionId) {
          throw new Error('No session ID found');
        }

        // Exchange session_id for user data
        const response = await axios.post(`${API}/auth/session`, {
          session_id: sessionId
        });

        if (response.data.success) {
          // Navigate to dashboard with user data
          navigate('/dashboard', { 
            replace: true, 
            state: { user: response.data.user } 
          });
        } else {
          throw new Error('Failed to create session');
        }
      } catch (error) {
        console.error('Auth error:', error);
        toast.error('Authentication failed');
        navigate('/', { replace: true });
      }
    };

    processAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a] pixel-grid">
      <div className="text-center pixel-card">
        <div className="inline-block w-16 h-16 border-4 border-[#00ff9f] border-t-transparent animate-spin mb-4" style={{borderRadius: 0}}></div>
        <p className="text-white text-2xl" style={{ fontFamily: 'Press Start 2P, cursive' }}>LOADING...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
