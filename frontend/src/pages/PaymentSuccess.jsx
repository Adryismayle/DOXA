import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');
  const [message, setMessage] = useState('VERIFYING PAYMENT...');
  const hasPolled = useRef(false);

  useEffect(() => {
    if (hasPolled.current) return;
    hasPolled.current = true;

    const sessionId = searchParams.get('session_id');
    
    if (!sessionId) {
      setStatus('error');
      setMessage('NO SESSION ID FOUND');
      return;
    }

    pollPaymentStatus(sessionId);
  }, [searchParams]);

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000; // 2 seconds

    if (attempts >= maxAttempts) {
      setStatus('error');
      setMessage('PAYMENT VERIFICATION TIMEOUT');
      toast.error('Please check your purchase in your profile');
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/status/${sessionId}`);
      
      if (response.data.status === 'paid') {
        setStatus('success');
        setMessage('PAYMENT SUCCESSFUL!');
        toast.success('Purchase completed!');
        
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 3000);
        return;
      } else if (response.data.status === 'expired') {
        setStatus('error');
        setMessage('PAYMENT SESSION EXPIRED');
        return;
      }

      // Continue polling
      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    } catch (error) {
      console.error('Payment status check error:', error);
      setStatus('error');
      setMessage('FAILED TO VERIFY PAYMENT');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden flex items-center justify-center">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <div className="relative z-10 pixel-card max-w-2xl text-center" data-testid="payment-status-card">
        {status === 'checking' && (
          <div>
            <div className="text-8xl mb-6 animate-pulse">🔄</div>
            <h1 className="text-3xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
              {message}
            </h1>
            <div className="inline-block w-16 h-16 border-4 border-[#00ff9f] border-t-transparent animate-spin"></div>
          </div>
        )}
        
        {status === 'success' && (
          <div data-testid="payment-success">
            <div className="text-8xl mb-6">✅</div>
            <h1 className="text-3xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
              {message}
            </h1>
            <p className="text-xl mb-6" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
              YOUR PURCHASE HAS BEEN PROCESSED
            </p>
            <p className="text-lg" style={{ fontFamily: 'VT323, monospace' }}>
              REDIRECTING TO DASHBOARD...
            </p>
          </div>
        )}
        
        {status === 'error' && (
          <div data-testid="payment-error">
            <div className="text-8xl mb-6">❌</div>
            <h1 className="text-3xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ff006e' }}>
              {message}
            </h1>
            <button
              onClick={() => navigate('/dashboard')}
              className="pixel-btn pixel-btn-primary mt-6"
            >
              RETURN TO DASHBOARD
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
