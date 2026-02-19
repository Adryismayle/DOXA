import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import AdRewardButton from "@/components/AdRewardButton";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/game/stats`);
      setStats(response.data.stats);
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      toast.error('Failed to load game data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdReward = async (amount, type) => {
    try {
      const response = await axios.post(`${API}/ads/reward`, {
        reward_amount: amount,
        reward_type: type,
        ad_unit_id: 'demo-ad-unit'
      });
      
      setUser(prev => ({ ...prev, balance: response.data.new_balance }));
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim reward');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <p className="text-2xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>LOADING...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 
            className="text-3xl md:text-5xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
            data-testid="dashboard-title"
          >
            COMMAND CENTER
          </h1>
          <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            COMMANDER: {user?.name}
          </p>
        </div>

        {/* Resources */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="pixel-card" data-testid="coins-display">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}>COINS</p>
                <p className="text-4xl mt-2" style={{ fontFamily: 'VT323, monospace' }}>{user?.balance?.coins || 0}</p>
              </div>
              <div className="text-5xl coin-spin">💰</div>
            </div>
          </div>
          
          <div className="pixel-card" data-testid="gems-display">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ff006e' }}>GEMS</p>
                <p className="text-4xl mt-2" style={{ fontFamily: 'VT323, monospace' }}>{user?.balance?.gems || 0}</p>
              </div>
              <div className="text-5xl">💎</div>
            </div>
          </div>
          
          <div className="pixel-card" data-testid="energy-display">
            <div>
              <p className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ffff' }}>ENERGY</p>
              <div className="energy-bar mb-2">
                <div 
                  className="energy-fill"
                  style={{ width: `${Math.min((user?.balance?.energy || 0) / 10, 100)}%` }}
                ></div>
              </div>
              <p className="text-2xl" style={{ fontFamily: 'VT323, monospace' }}>{user?.balance?.energy || 0} / 1000</p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="pixel-card">
            <h2 className="text-xl mb-6" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>QUICK ACTIONS</h2>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/minigames')}
                className="pixel-btn pixel-btn-primary w-full"
                data-testid="play-minigames-button"
              >
                🎮 PLAY MINIGAMES
              </button>
              
              <button
                onClick={() => navigate('/territory')}
                className="pixel-btn pixel-btn-secondary w-full"
                data-testid="view-territories-button"
              >
                🌍 VIEW TERRITORIES
              </button>
              
              <button
                onClick={() => navigate('/shop')}
                className="pixel-btn pixel-btn-gold w-full"
                data-testid="visit-shop-button"
              >
                🛍 VISIT SHOP
              </button>
              
              <AdRewardButton 
                rewardAmount={50}
                rewardType="coins"
                onRewardEarned={handleAdReward}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="pixel-card">
            <h2 className="text-xl mb-6" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>STATISTICS</h2>
            <div className="space-y-4" style={{ fontFamily: 'VT323, monospace', fontSize: '20px' }}>
              <div className="flex justify-between border-b-2 border-[#00ff9f] pb-2">
                <span>GAMES PLAYED:</span>
                <span className="text-[#00ffff]">{stats?.total_games_played || 0}</span>
              </div>
              <div className="flex justify-between border-b-2 border-[#00ff9f] pb-2">
                <span>ENERGY EARNED:</span>
                <span className="text-[#00ffff]">{stats?.total_energy_earned || 0}</span>
              </div>
              <div className="flex justify-between border-b-2 border-[#00ff9f] pb-2">
                <span>TERRITORIES:</span>
                <span className="text-[#00ffff]">{stats?.territories_owned || 0}</span>
              </div>
              <div className="flex justify-between border-b-2 border-[#00ff9f] pb-2">
                <span>ACTIVE MINERS:</span>
                <span className="text-[#00ffff]">{stats?.active_miners || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Season Pass Teaser */}
        <div className="pixel-card text-center">
          <h2 className="text-2xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}>SEASON PASS</h2>
          <p className="text-xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
            CURRENT TIER: {user?.season_pass?.tier?.toUpperCase() || 'FREE'}
          </p>
          <p className="text-lg mb-6" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            LEVEL {user?.season_pass?.level || 1} / 50
          </p>
          <button
            onClick={() => navigate('/season-pass')}
            className="pixel-btn pixel-btn-gold"
            data-testid="view-season-pass-button"
          >
            VIEW SEASON PASS
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
