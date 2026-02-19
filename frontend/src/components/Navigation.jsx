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
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  return (
    <nav className="relative z-20 border-b-4 border-[#00ff9f] bg-[#1a1a2e]">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div 
            className="text-2xl cursor-pointer hover:text-[#00ffff] transition-colors"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
            onClick={() => navigate('/dashboard')}
            data-testid="nav-logo"
          >
            DOXA
          </div>
          
          <div className="hidden md:flex items-center gap-6" style={{ fontFamily: 'VT323, monospace', fontSize: '20px' }}>
            <button 
              onClick={() => navigate('/dashboard')}
              className="hover:text-[#00ffff] transition-colors"
              data-testid="nav-dashboard"
            >
              DASHBOARD
            </button>
            <button 
              onClick={() => navigate('/minigames')}
              className="hover:text-[#00ffff] transition-colors"
              data-testid="nav-minigames"
            >
              MINIGAMES
            </button>
            <button 
              onClick={() => navigate('/territory')}
              className="hover:text-[#00ffff] transition-colors"
              data-testid="nav-territory"
            >
              TERRITORY
            </button>
            <button 
              onClick={() => navigate('/season-pass')}
              className="hover:text-[#00ffff] transition-colors"
              data-testid="nav-season-pass"
            >
              SEASON PASS
            </button>
            <button 
              onClick={() => navigate('/shop')}
              className="hover:text-[#00ffff] transition-colors"
              data-testid="nav-shop"
            >
              SHOP
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-lg" style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="pixel-btn pixel-btn-danger text-sm"
              data-testid="logout-button"
            >
              LOGOUT
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
