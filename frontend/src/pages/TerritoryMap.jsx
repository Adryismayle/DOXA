import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TERRITORIES = [
  { id: 'alpha_centauri', name: 'ALPHA CENTAURI', icon: '🌌', cost: 500, reward: '+10 coins/hr' },
  { id: 'proxima_b', name: 'PROXIMA B', icon: '🌍', cost: 800, reward: '+15 coins/hr' },
  { id: 'kepler_452b', name: 'KEPLER-452B', icon: '🌏', cost: 1200, reward: '+25 coins/hr' },
  { id: 'trappist_1e', name: 'TRAPPIST-1E', icon: '🪐', cost: 2000, reward: '+40 coins/hr' },
  { id: 'betelgeuse', name: 'BETELGEUSE', icon: '🔴', cost: 3500, reward: '+70 coins/hr' },
  { id: 'andromeda', name: 'ANDROMEDA', icon: '🌌', cost: 5000, reward: '+100 coins/hr' }
];

const TerritoryMap = ({ user, setUser }) => {
  const navigate = useNavigate();

  const claimTerritory = async (territory) => {
    try {
      const response = await axios.post(`${API}/game/territory/claim`, {
        territory_id: territory.id
      });
      
      toast.success(response.data.message);
      
      // Refresh user data
      const userResponse = await axios.get(`${API}/auth/me`);
      setUser(userResponse.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim territory');
    }
  };

  const isClaimed = (territoryId) => {
    return user?.territories?.includes(territoryId);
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
            data-testid="territory-title"
          >
            TERRITORY MAP
          </h1>
          <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            EXPAND YOUR EMPIRE
          </p>
          <p className="text-lg mt-2" style={{ fontFamily: 'VT323, monospace', color: '#ffd700' }}>
            YOUR COINS: {user?.balance?.coins || 0}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TERRITORIES.map((territory) => {
            const claimed = isClaimed(territory.id);
            
            return (
              <div 
                key={territory.id}
                className={`pixel-card ${claimed ? 'border-[#ffd700]' : ''}`}
                data-testid={`territory-${territory.id}`}
              >
                <div className="text-center">
                  <div className="text-6xl mb-4">{territory.icon}</div>
                  <h3 
                    className="text-lg mb-2"
                    style={{ fontFamily: 'Press Start 2P, cursive', color: claimed ? '#ffd700' : '#00ff9f' }}
                  >
                    {territory.name}
                  </h3>
                  <p className="text-md mb-4" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                    {territory.reward}
                  </p>
                  
                  {claimed ? (
                    <div className="pixel-btn pixel-btn-gold cursor-default" data-testid={`claimed-${territory.id}`}>
                      ✅ CLAIMED
                    </div>
                  ) : (
                    <button
                      onClick={() => claimTerritory(territory)}
                      className="pixel-btn pixel-btn-primary"
                      disabled={user?.balance?.coins < territory.cost}
                      data-testid={`claim-${territory.id}-button`}
                    >
                      CLAIM ({territory.cost} COINS)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 pixel-card text-center">
          <h3 className="text-xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            TERRITORIES OWNED
          </h3>
          <p className="text-5xl" style={{ fontFamily: 'VT323, monospace' }}>
            {user?.territories?.length || 0} / {TERRITORIES.length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TerritoryMap;
