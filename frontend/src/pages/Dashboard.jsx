import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import AdRewardButton from "@/components/AdRewardButton";
import ShipView from "@/components/ShipView";
import ShipSelector from "@/components/ShipSelector";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showShipSelector, setShowShipSelector] = useState(false);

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

  // Calculate total mining power
  const totalMiningPower = user?.miners?.reduce((sum, miner) => sum + (miner.power || 0), 0) || 0;
  const coinsPerHour = totalMiningPower * 60; // Each power point = 60 coins/hour

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-2 sm:px-4 py-4 sm:py-8 max-w-7xl">
        {/* Ship View */}
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-2 gap-2">
            <h2 className="text-sm sm:text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
              YOUR FLAGSHIP
            </h2>
            <button
              onClick={() => setShowShipSelector(true)}
              className="pixel-btn text-xs w-full sm:w-auto"
              style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', color: '#000' }}
              data-testid="change-ship-button"
            >
              🚀 CHANGE SHIP
            </button>
          </div>
          <ShipView 
            ship={user?.ship} 
            userName={user?.name?.split(' ')[0]?.toUpperCase() || 'UNKNOWN'}
          />
        </div>

        {/* Header with Power Stats */}
        <div className="mb-4 sm:mb-6">
          <div className="pixel-card glow-pulse" style={{ borderColor: '#a855f7' }}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {/* Commander Info */}
              <div className="text-center md:text-left">
                <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>EXPLORER</p>
                <h2 className="text-sm sm:text-xl number-pulse break-all" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                  {user?.name?.split(' ')[0]?.toUpperCase() || 'UNKNOWN'}
                </h2>
              </div>
              
              {/* Mining Power */}
              <div className="text-center power-surge">
                <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>⚡ POWER ⚡</p>
                <p className="text-2xl sm:text-4xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }} data-testid="total-mining-power">
                  {totalMiningPower}
                </p>
              </div>
              
              {/* Coins/Hour */}
              <div className="text-center">
                <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>💎 DXC/HR 💎</p>
                <p className="text-2xl sm:text-4xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
                  +{coinsPerHour}
                </p>
              </div>
              
              {/* Active Miners */}
              <div className="text-center">
                <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>🛸 MODULES 🛸</p>
                <p className="text-2xl sm:text-4xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                  {user?.miners?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Layout - Mining Area + Resources */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Mining Rig Display (Left - 2 columns) */}
          <div className="lg:col-span-2">
            <div className="pixel-card h-full" style={{ borderColor: '#a855f7' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                  SHIP MODULES
                </h2>
                <button
                  onClick={() => navigate('/shop')}
                  className="pixel-btn text-sm"
                  style={{ background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', color: '#fff' }}
                  data-testid="add-rig-button"
                >\n                  + UPGRADE\n                </button>
              </div>
              
              {/* Miners Grid */}
              {user?.miners && user.miners.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {user.miners.map((miner, index) => (
                    <div 
                      key={index}
                      className="border-4 p-3 text-center hover:border-[#60a5fa] transition-colors mining-active glow-pulse"
                      style={{
                        borderColor: '#a855f7',
                        background: 'linear-gradient(135deg, #1a0a2e 0%, #16213e 100%)',
                        boxShadow: '0 0 15px rgba(168, 85, 247, 0.3), inset 0 0 10px rgba(168, 85, 247, 0.1)'
                      }}
                      data-testid={`miner-slot-${index}`}
                    >
                      <div className="text-5xl mb-2 mining-active">
                        {miner.type === 'basic' ? '🔧' : miner.type === 'advanced' ? '⚙️' : '🚀'}
                      </div>
                      <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>
                        {miner.type.toUpperCase()} MODULE
                      </p>
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-xs" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>PWR:</span>
                        <p className="text-xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}>
                          {miner.power}
                        </p>
                      </div>
                      {/* Mining status indicator */}
                      <div className="mt-2 flex items-center justify-center gap-1">
                        <div className="w-2 h-2 rounded-full blink" style={{ background: '#a855f7' }}></div>
                        <span className="text-xs" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>ACTIVE</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Empty Slots */}
                  {[...Array(Math.max(0, 8 - (user?.miners?.length || 0)))].map((_, i) => (
                    <div 
                      key={`empty-${i}`}
                      className="border-4 border-[#333] p-3 text-center opacity-30 hover:opacity-50 transition-all cursor-pointer"
                      onClick={() => navigate('/shop')}
                      data-testid={`empty-slot-${i}`}
                      style={{
                        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
                        borderColor: '#444'
                      }}
                    >
                      <div className="text-4xl mb-2">📦</div>
                      <p className="text-xs" style={{ fontFamily: 'VT323, monospace' }}>EMPTY BAY</p>
                      <p className="text-xs mt-1" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>CLICK TO INSTALL</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🚀</div>
                  <p className="text-xl mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}>
                    COMING SOON
                  </p>
                  <p className="text-lg mb-6" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>
                    Ship upgrades are under development
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Resources Panel (Right - 1 column) */}
          <div className="space-y-6">
            {/* Doxacoin */}
            <div className="pixel-card glow-pulse" data-testid="coins-display" style={{
              background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
              borderColor: '#60a5fa'
            }}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm mb-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>💎 DOXACOIN 💎</p>
                  <p className="text-5xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
                    {user?.balance?.coins || 0}
                  </p>
                  <p className="text-xs mt-1" style={{ fontFamily: 'VT323, monospace', color: '#93c5fd' }}>DXC</p>
                </div>
                <div className="text-6xl coin-spin">💎</div>
              </div>
            </div>
            
            {/* Diamandoxi */}
            <div className="pixel-card glow-pulse" data-testid="gems-display" style={{
              background: 'linear-gradient(135deg, #581c87 0%, #6b21a8 100%)',
              borderColor: '#a855f7'
            }}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm mb-1" style={{ fontFamily: 'VT323, monospace', color: '#c084fc' }}>✨ DIAMANDOXI ✨</p>
                  <p className="text-5xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                    {user?.balance?.gems || 0}
                  </p>
                  <p className="text-xs mt-1" style={{ fontFamily: 'VT323, monospace', color: '#c084fc' }}>EVENT CRYSTAL</p>
                </div>
                <div className="text-6xl mining-active">✨</div>
              </div>
            </div>
            
            {/* Energy */}
            <div className="pixel-card glow-pulse" data-testid="energy-display" style={{
              background: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
              borderColor: '#5eead4'
            }}>
              <p className="text-sm mb-2" style={{ fontFamily: 'VT323, monospace', color: '#5eead4' }}>⚡ OPERATIONAL ENERGY ⚡</p>
              <div className="energy-bar mb-2" style={{
                height: '32px',
                borderColor: '#5eead4',
                boxShadow: '0 0 10px rgba(94, 234, 212, 0.3)'
              }}>
                <div 
                  className="energy-fill"
                  style={{ 
                    width: `${Math.min((user?.balance?.energy || 0) / 10, 100)}%`,
                    background: 'repeating-linear-gradient(90deg, #5eead4 0px, #5eead4 8px, #2dd4bf 8px, #2dd4bf 16px)',
                    boxShadow: '0 0 15px rgba(94, 234, 212, 0.8)'
                  }}
                ></div>
              </div>
              <p className="text-3xl number-pulse" style={{ fontFamily: 'Press Start 2P, cursive', color: '#5eead4' }}>
                {user?.balance?.energy || 0} / 1000
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Section - Actions & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="pixel-card">
            <h2 className="text-lg mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
              ACTIONS
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/minigames')}
                className="pixel-btn pixel-btn-primary"
                data-testid="play-minigames-button"
              >
                🎮 MINIGAMES
              </button>
              
              <AdRewardButton 
                rewardAmount={50}
                rewardType="coins"
                onRewardEarned={handleAdReward}
              />
              
              <button
                onClick={() => toast.info('STAR MAP - Coming Soon!', { icon: '🌍' })}
                className="pixel-btn opacity-50 cursor-not-allowed"
                style={{ background: '#444' }}
                data-testid="view-territories-button"
              >
                🌍 MAP <span className="text-[8px]">SOON</span>
              </button>
              
              <button
                onClick={() => toast.info('EXPLORER PASS - Coming Soon!', { icon: '⭐' })}
                className="pixel-btn opacity-50 cursor-not-allowed"
                style={{ background: '#444' }}
                data-testid="view-season-pass-button"
              >
                ⭐ PASS <span className="text-[8px]">SOON</span>
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="pixel-card">
            <h2 className="text-lg mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
              STATISTICS
            </h2>
            <div className="space-y-3" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
              <div className="flex justify-between items-center border-b-2 border-[#00ff9f] pb-2">
                <span>🎮 GAMES PLAYED:</span>
                <span className="text-[#00ffff] text-xl">{stats?.total_games_played || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b-2 border-[#00ff9f] pb-2">
                <span>⚡ ENERGY EARNED:</span>
                <span className="text-[#00ffff] text-xl">{stats?.total_energy_earned || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b-2 border-[#00ff9f] pb-2">
                <span>🌍 TERRITORIES:</span>
                <span className="text-[#00ffff] text-xl">{stats?.territories_owned || 0} / 6</span>
              </div>
              <div className="flex justify-between items-center border-b-2 border-[#00ff9f] pb-2">
                <span>🏆 SEASON LVL:</span>
                <span className="text-[#ffd700] text-xl">{user?.season_pass?.level || 1}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ship Selector Modal */}
      <ShipSelector
        open={showShipSelector}
        onClose={() => setShowShipSelector(false)}
        currentShip={user?.ship}
        onSave={(newShip) => {
          setUser(prev => ({ ...prev, ship: newShip }));
        }}
      />
    </div>
  );
};

export default Dashboard;
