import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MINERS = [
  { id: 'basic', name: 'BASIC MINER', icon: '🔧', cost: 200, power: 1, description: '+1 COIN/MIN' },
  { id: 'advanced', name: 'ADVANCED MINER', icon: '⛏️', cost: 800, power: 5, description: '+5 COINS/MIN' },
  { id: 'elite', name: 'ELITE MINER', icon: '🚀', cost: 2000, power: 15, description: '+15 COINS/MIN' }
];

const ENERGY_PACKS = [
  { id: 'energy_boost_small', name: 'SMALL ENERGY PACK', amount: 500, price: 2.99, icon: '⚡' },
  { id: 'energy_boost_large', name: 'LARGE ENERGY PACK', amount: 2500, price: 9.99, icon: '⚡⚡' }
];

const Shop = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [purchasing, setPurchasing] = useState(null);

  const purchaseMiner = async (miner) => {
    try {
      const response = await axios.post(`${API}/game/miner/purchase`, {
        miner_type: miner.id
      });
      
      toast.success(response.data.message);
      
      // Refresh user data
      const userResponse = await axios.get(`${API}/auth/me`);
      setUser(userResponse.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to purchase miner');
    }
  };

  const purchaseEnergyPack = async (pack) => {
    setPurchasing(pack.id);
    try {
      const originUrl = window.location.origin;
      const response = await axios.post(`${API}/payments/checkout`, {
        package_id: pack.id,
        origin_url: originUrl
      });
      
      window.location.href = response.data.checkout_url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to initiate purchase');
      setPurchasing(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-12">
          <h1 
            className="text-3xl md:text-5xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
            data-testid="shop-title"
          >
            SHOP
          </h1>
          <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            UPGRADE YOUR ARSENAL
          </p>
          <p className="text-lg mt-2" style={{ fontFamily: 'VT323, monospace', color: '#ffd700' }}>
            YOUR COINS: {user?.balance?.coins || 0}
          </p>
        </div>

        {/* Miners Section */}
        <div className="mb-12">
          <h2 className="text-2xl mb-6 text-center" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            MINERS
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MINERS.map((miner) => (
              <div key={miner.id} className="pixel-card text-center" data-testid={`miner-${miner.id}`}>
                <div className="text-6xl mb-4">{miner.icon}</div>
                <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>
                  {miner.name}
                </h3>
                <p className="text-md mb-4" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                  {miner.description}
                </p>
                <button
                  onClick={() => purchaseMiner(miner)}
                  className="pixel-btn pixel-btn-primary"
                  disabled={user?.balance?.coins < miner.cost}
                  data-testid={`buy-${miner.id}-button`}
                >
                  BUY ({miner.cost} COINS)
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Energy Packs Section */}
        <div>
          <h2 className="text-2xl mb-6 text-center" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ffff' }}>
            ENERGY PACKS (USD)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {ENERGY_PACKS.map((pack) => (
              <div key={pack.id} className="pixel-card text-center" data-testid={`energy-${pack.id}`}>
                <div className="text-6xl mb-4">{pack.icon}</div>
                <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>
                  {pack.name}
                </h3>
                <p className="text-2xl mb-4" style={{ fontFamily: 'VT323, monospace', color: '#00ffff' }}>
                  {pack.amount} ENERGY
                </p>
                <p className="text-xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}>
                  ${pack.price}
                </p>
                <button
                  onClick={() => purchaseEnergyPack(pack)}
                  disabled={purchasing === pack.id}
                  className="pixel-btn pixel-btn-gold"
                  data-testid={`buy-${pack.id}-button`}
                >
                  {purchasing === pack.id ? 'PROCESSING...' : 'BUY NOW'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Active Miners */}
        <div className="mt-12 pixel-card">
          <h3 className="text-xl mb-4 text-center" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            YOUR MINERS
          </h3>
          {user?.miners?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {user.miners.map((miner, index) => (
                <div key={index} className="text-center border-2 border-[#00ff9f] p-4">
                  <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                    {miner.type.toUpperCase()}
                  </p>
                  <p className="text-sm" style={{ fontFamily: 'VT323, monospace', color: '#00ffff' }}>
                    POWER: {miner.power}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-xl" style={{ fontFamily: 'VT323, monospace' }}>
              NO MINERS YET
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
