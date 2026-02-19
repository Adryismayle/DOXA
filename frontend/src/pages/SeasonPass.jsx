import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const REWARDS = [
  { level: 1, free: '100 Coins', premium: '200 Coins + 10 Gems' },
  { level: 5, free: '200 Coins', premium: '500 Coins + 25 Gems' },
  { level: 10, free: '300 Coins', premium: '1000 Coins + 50 Gems + Exclusive Miner' },
  { level: 15, free: '400 Coins', premium: '1500 Coins + 100 Gems' },
  { level: 20, free: '500 Coins', premium: '2500 Coins + 200 Gems + Territory Boost' },
  { level: 25, free: '600 Coins', premium: '3000 Coins + 300 Gems' },
  { level: 30, free: '800 Coins', premium: '5000 Coins + 500 Gems + Legendary Miner' },
  { level: 40, free: '1000 Coins', premium: '7500 Coins + 750 Gems' },
  { level: 50, free: '2000 Coins', premium: '15000 Coins + 2000 Gems + Ultimate Title' }
];

const SeasonPass = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [purchasing, setPurchasing] = useState(false);

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      const originUrl = window.location.origin;
      const response = await axios.post(`${API}/payments/checkout`, {
        package_id: 'season_pass_premium',
        origin_url: originUrl
      });
      
      window.location.href = response.data.checkout_url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to initiate purchase');
      setPurchasing(false);
    }
  };

  const isPremium = user?.season_pass?.tier === 'premium';
  const currentLevel = user?.season_pass?.level || 1;

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-12">
          <h1 
            className="text-3xl md:text-5xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}
            data-testid="season-pass-title"
          >
            SEASON PASS
          </h1>
          <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            UNLOCK PREMIUM REWARDS
          </p>
        </div>

        {/* Current Status */}
        <div className="pixel-card mb-8 text-center">
          <h2 className="text-2xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            YOUR STATUS
          </h2>
          <p className="text-xl mb-2" style={{ fontFamily: 'VT323, monospace' }}>
            TIER: <span className={isPremium ? 'text-[#ffd700]' : 'text-[#00bfff]'}>
              {isPremium ? 'PREMIUM' : 'FREE'}
            </span>
          </p>
          <p className="text-lg" style={{ fontFamily: 'VT323, monospace' }}>
            LEVEL: {currentLevel} / 50
          </p>
          <div className="energy-bar mt-4 max-w-md mx-auto">
            <div className="energy-fill" style={{ width: `${(currentLevel / 50) * 100}%` }}></div>
          </div>
        </div>

        {/* Upgrade CTA */}
        {!isPremium && (
          <div className="pixel-card mb-8 text-center bg-gradient-to-r from-[#1a1a2e] to-[#2a1a3e]">
            <h2 className="text-2xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}>
              UPGRADE TO PREMIUM
            </h2>
            <p className="text-xl mb-6" style={{ fontFamily: 'VT323, monospace' }}>
              GET 3X MORE REWARDS + EXCLUSIVE ITEMS
            </p>
            <p className="text-3xl mb-6" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
              $9.99
            </p>
            <button
              onClick={handlePurchase}
              disabled={purchasing}
              className="pixel-btn pixel-btn-gold text-lg px-8"
              data-testid="purchase-premium-button"
            >
              {purchasing ? 'PROCESSING...' : 'UPGRADE NOW'}
            </button>
          </div>
        )}

        {/* Rewards Table */}
        <div className="pixel-card">
          <h2 className="text-2xl mb-6 text-center" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            REWARDS
          </h2>
          
          <div className="space-y-4">
            {REWARDS.map((reward) => (
              <div 
                key={reward.level}
                className={`grid grid-cols-3 gap-4 p-4 border-2 ${
                  currentLevel >= reward.level ? 'border-[#ffd700]' : 'border-[#00ff9f]'
                }`}
                data-testid={`reward-level-${reward.level}`}
              >
                <div className="text-center">
                  <p className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>
                    LVL {reward.level}
                  </p>
                  {currentLevel >= reward.level && <span className="text-2xl">✅</span>}
                </div>
                <div>
                  <p className="text-sm mb-1" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
                    FREE TIER
                  </p>
                  <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                    {reward.free}
                  </p>
                </div>
                <div>
                  <p className="text-sm mb-1" style={{ fontFamily: 'VT323, monospace', color: '#ffd700' }}>
                    PREMIUM TIER
                  </p>
                  <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                    {reward.premium}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center pixel-card">
          <p className="text-lg" style={{ fontFamily: 'VT323, monospace' }}>
            ⭐ EARN XP BY PLAYING MINIGAMES AND CLAIMING TERRITORIES ⭐
          </p>
        </div>
      </div>
    </div>
  );
};

export default SeasonPass;
