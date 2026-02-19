import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Navigation = ({ user }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
      toast.success('Transmission ended');
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to disconnect');
    }
  };

  const handleComingSoon = (feature) => {
    toast.info(`${feature} - COMING SOON!`, {
      icon: '🚀',
      description: 'This feature is under development'
    });
  };

  return (
    <nav className="relative z-20 border-b-4 bg-[#1a1a2e]" style={{ borderColor: '#a855f7' }}>
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div 
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate('/dashboard')}
            data-testid="nav-logo"
          >
            <img 
              src="/doxa-text-logo.png" 
              alt="DOXA" 
              className="h-8 sm:h-10"
              style={{ 
                imageRendering: 'pixelated',
                filter: 'drop-shadow(0 0 8px rgba(96, 165, 250, 0.6))'
              }}
            />
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
            <button 
              onClick={() => navigate('/dashboard')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-dashboard"
            >
              COMMAND
            </button>
            <button 
              onClick={() => navigate('/minigames')}
              className="hover:text-[#a855f7] transition-colors text-[#00ff9f]"
              data-testid="nav-minigames"
            >
              GAMES
            </button>
            <button 
              onClick={() => handleComingSoon('STAR MAP')}
              className="transition-colors text-[#666] cursor-not-allowed relative group"
              data-testid="nav-territory"
            >
              MAP
              <span className="absolute -top-1 -right-1 text-[8px] text-[#fbbf24]">SOON</span>
            </button>
            <button 
              onClick={() => handleComingSoon('EXPLORER PASS')}
              className="transition-colors text-[#666] cursor-not-allowed relative group"
              data-testid="nav-season-pass"
            >
              PASS
              <span className="absolute -top-1 -right-1 text-[8px] text-[#fbbf24]">SOON</span>
            </button>
            <button 
              onClick={() => handleComingSoon('SHIPYARD')}
              className="transition-colors text-[#666] cursor-not-allowed relative group"
              data-testid="nav-shop"
            >
              SHOP
              <span className="absolute -top-1 -right-1 text-[8px] text-[#fbbf24]">SOON</span>
            </button>
            <span className="text-sm" style={{ color: '#a855f7' }}>
              {user?.name?.split(' ')[0]?.toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="pixel-btn pixel-btn-danger text-xs px-3 py-2"
              data-testid="logout-button"
            >
              EXIT
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden pixel-btn text-xs px-3 py-2"
            style={{ background: '#a855f7', color: '#fff' }}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 space-y-3" style={{ fontFamily: 'VT323, monospace', fontSize: '20px' }}>
            <button 
              onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-4 hover:bg-[#a855f7] hover:bg-opacity-20 border-l-4 border-[#a855f7]"
            >
              COMMAND CENTER
            </button>
            <button 
              onClick={() => { navigate('/minigames'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-4 hover:bg-[#a855f7] hover:bg-opacity-20 border-l-4 border-[#00ff9f] text-[#00ff9f]"
            >
              TRAINING SIMS ✓
            </button>
            <button 
              onClick={() => { handleComingSoon('STAR MAP'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-4 border-l-4 border-[#666] text-[#666]"
            >
              STAR MAP <span className="text-xs text-[#fbbf24]">(COMING SOON)</span>
            </button>
            <button 
              onClick={() => { handleComingSoon('EXPLORER PASS'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-4 border-l-4 border-[#666] text-[#666]"
            >
              EXPLORER PASS <span className="text-xs text-[#fbbf24]">(COMING SOON)</span>
            </button>
            <button 
              onClick={() => { handleComingSoon('SHIPYARD'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-4 border-l-4 border-[#666] text-[#666]"
            >
              SHIPYARD <span className="text-xs text-[#fbbf24]">(COMING SOON)</span>
            </button>
            <div className="px-4 py-2 border-t-2 border-[#a855f7]">
              <p className="text-sm mb-2" style={{ color: '#60a5fa' }}>COMMANDER: {user?.name?.split(' ')[0]?.toUpperCase()}</p>
              <button
                onClick={handleLogout}
                className="pixel-btn pixel-btn-danger w-full"
              >
                DISCONNECT
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
