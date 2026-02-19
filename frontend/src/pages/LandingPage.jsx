import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import CinematicIntro from "@/pages/CinematicIntro";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LandingPage = () => {
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(false);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    // Check if user has seen intro before
    const introSeen = localStorage.getItem('doxa_intro_seen');
    if (introSeen) {
      setHasSeenIntro(true);
    }
  }, []);

  const handleStartGame = () => {
    if (!hasSeenIntro) {
      setShowIntro(true);
    } else {
      handleLogin();
    }
  };

  const handleIntroComplete = () => {
    localStorage.setItem('doxa_intro_seen', 'true');
    setHasSeenIntro(true);
    setShowIntro(false);
    handleLogin();
  };

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      await axios.post(`${API}/auth/demo`, {}, { withCredentials: true });
      toast.success('Demo session created!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to create demo session');
    } finally {
      setDemoLoading(false);
    }
  };

  if (showIntro) {
    return <CinematicIntro onComplete={handleIntroComplete} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      {/* Pixel grid background */}
      <div className="pixel-grid absolute inset-0 opacity-20"></div>
      
      {/* Scanlines effect */}
      <div className="scanlines absolute inset-0"></div>

      {/* Stars */}
      <div className="absolute inset-0">
        {[...Array(80)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random(),
              animation: `blink ${2 + Math.random() * 3}s infinite`
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Logo */}
        <div className="text-center mb-8 pixel-fade-in">
          <img 
            src="/doxa-logo.png" 
            alt="DOXA: The Lost Galaxy"
            className="w-64 sm:w-80 md:w-96 lg:w-[420px] mx-auto mb-4 glow-pulse"
            style={{ 
              filter: 'drop-shadow(0 0 30px rgba(96, 165, 250, 0.6))',
              imageRendering: 'auto'
            }}
            data-testid="game-logo"
          />
          <h2 
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}
          >
            THE LOST GALAXY
          </h2>
          <p className="text-xl md:text-2xl" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>
            EXPLORE • MINE • DISCOVER
          </p>
        </div>

        {/* Pixel art spaceship */}
        <div className="mb-12 pixel-card w-72 h-72 flex items-center justify-center glow-pulse" style={{
          borderColor: '#a855f7',
          background: 'linear-gradient(135deg, #1a0a2e 0%, #0f3460 100%)'
        }}>
          <div className="text-center">
            <div className="text-8xl mb-4 mining-active">🚀</div>
            <p className="text-lg" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>DAMAGED EXPLORER SHIP</p>
            <p className="text-sm mt-2" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>STATUS: OPERATIONAL</p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl">
          <div className="pixel-card text-center glow-pulse" style={{ borderColor: '#60a5fa' }} data-testid="feature-explore">
            <div className="text-5xl mb-4">🌌</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>EXPLORE</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Chart unknown star systems</p>
          </div>
          
          <div className="pixel-card text-center glow-pulse" style={{ borderColor: '#a855f7' }} data-testid="feature-mine">
            <div className="text-5xl mb-4">⛏️</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>MINE</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Harvest rare resources</p>
          </div>
          
          <div className="pixel-card text-center glow-pulse" style={{ borderColor: '#fbbf24' }} data-testid="feature-discover">
            <div className="text-5xl mb-4">🔮</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}>DISCOVER</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Find the lost galaxy</p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleStartGame}
          className="pixel-btn text-2xl px-16 py-8 bounce"
          style={{
            background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)',
            color: '#fff',
            boxShadow: '0 0 30px rgba(168, 85, 247, 0.6), 4px 4px 0 0 #000'
          }}
          data-testid="start-game-button"
        >
          {hasSeenIntro ? 'CONTINUE JOURNEY' : 'BEGIN TRANSMISSION'}
        </button>

        {/* Footer text */}
        <p className="mt-8 text-center" style={{ fontFamily: 'VT323, monospace', fontSize: '18px', color: '#a855f7' }}>
          &gt; GOOGLE AUTH REQUIRED TO SAVE PROGRESS &lt;
        </p>

        {/* Demo Button */}
        <button
          onClick={handleDemoLogin}
          disabled={demoLoading}
          className="mt-4 pixel-btn text-sm"
          style={{
            background: 'linear-gradient(135deg, #333 0%, #555 100%)',
            color: '#aaa',
          }}
          data-testid="demo-login-button"
        >
          {demoLoading ? 'LOADING...' : '🎮 TRY DEMO'}
        </button>
        
        {hasSeenIntro && (
          <button
            onClick={() => {
              localStorage.removeItem('doxa_intro_seen');
              setHasSeenIntro(false);
              setShowIntro(true);
            }}
            className="mt-4 text-sm underline"
            style={{ fontFamily: 'VT323, monospace', color: '#666' }}
          >
            REPLAY STORY
          </button>
        )}
      </div>
    </div>
  );
};

export default LandingPage;
