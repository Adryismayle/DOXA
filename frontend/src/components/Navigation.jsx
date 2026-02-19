import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Navigation = ({ user }) => {
  const navigate = useNavigate();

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

  return (
    <nav className="relative z-20 border-b-4 bg-[#1a1a2e]" style={{ borderColor: '#a855f7' }}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div 
            className="text-2xl cursor-pointer hover:text-[#60a5fa] transition-colors"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7', textShadow: '0 0 10px rgba(168, 85, 247, 0.6)' }}
            onClick={() => navigate('/dashboard')}
            data-testid="nav-logo"
          >
            DOXA
          </div>
          
          <div className="hidden md:flex items-center gap-6" style={{ fontFamily: 'VT323, monospace', fontSize: '20px' }}>
            <button 
              onClick={() => navigate('/dashboard')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-dashboard"
            >
              COMMAND CENTER
            </button>
            <button 
              onClick={() => navigate('/minigames')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-minigames"
            >
              TRAINING SIMS
            </button>
            <button 
              onClick={() => navigate('/territory')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-territory"
            >
              STAR MAP
            </button>
            <button 
              onClick={() => navigate('/season-pass')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-season-pass"
            >
              EXPLORER PASS
            </button>
            <button 
              onClick={() => navigate('/shop')}
              className="hover:text-[#a855f7] transition-colors"
              data-testid="nav-shop"
            >
              SHIPYARD
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-lg" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>
              CMDR: {user?.name?.split(' ')[0]?.toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="pixel-btn pixel-btn-danger text-sm"
              data-testid="logout-button"
            >
              DISCONNECT
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
