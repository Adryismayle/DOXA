import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Available ships with their stats
const AVAILABLE_SHIPS = [
  {
    id: 'cruiser',
    name: 'PHOENIX CRUISER',
    image: '/ship1.gif',
    description: 'A balanced vessel perfect for explorers. Good shields and sensors.',
    stats: {
      speed: 3,
      shields: 4,
      firepower: 3,
      sensors: 4
    },
    color: '#f97316' // Orange accent
  },
  {
    id: 'battleship',
    name: 'IRON VANGUARD',
    image: '/ship2.gif',
    description: 'Heavy warship built for combat. Superior firepower and armor.',
    stats: {
      speed: 2,
      shields: 5,
      firepower: 5,
      sensors: 3
    },
    color: '#ef4444' // Red accent
  }
];

const StatBar = ({ label, value, maxValue = 5, color }) => (
  <div className="flex items-center gap-2">
    <span className="text-xs w-20" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>
      {label}
    </span>
    <div className="flex gap-1">
      {[...Array(maxValue)].map((_, i) => (
        <div
          key={i}
          className="w-4 h-3 border"
          style={{
            borderColor: color,
            background: i < value ? color : 'transparent',
            boxShadow: i < value ? `0 0 6px ${color}` : 'none'
          }}
        />
      ))}
    </div>
  </div>
);

const ShipSelector = ({ open, onClose, currentShip, onSave }) => {
  const [selectedShip, setSelectedShip] = useState(currentShip?.id || 'cruiser');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentShip?.id) {
      setSelectedShip(currentShip.id);
    }
  }, [currentShip]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const ship = AVAILABLE_SHIPS.find(s => s.id === selectedShip);
      await axios.post(`${API}/game/ship/update`, { 
        ship: {
          id: ship.id,
          name: ship.name,
          image: ship.image,
          stats: ship.stats
        }
      });
      toast.success(`${ship.name} selected as your flagship!`);
      onSave({
        id: ship.id,
        name: ship.name,
        image: ship.image,
        stats: ship.stats
      });
      onClose();
    } catch (error) {
      toast.error('Failed to select ship');
    } finally {
      setSaving(false);
    }
  };

  const selectedShipData = AVAILABLE_SHIPS.find(s => s.id === selectedShip);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#0a0a1a] border-4 max-w-4xl max-h-[90vh] overflow-y-auto" style={{ borderColor: '#a855f7' }}>
        <DialogHeader>
          <DialogTitle
            className="text-2xl sm:text-3xl text-center"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
          >
            SELECT YOUR SHIP
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choose your flagship from the available ships
          </DialogDescription>
        </DialogHeader>

        <div className="p-4 sm:p-6">
          {/* Ship Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
            {AVAILABLE_SHIPS.map((ship) => (
              <div
                key={ship.id}
                onClick={() => setSelectedShip(ship.id)}
                className={`relative cursor-pointer transition-all duration-300 border-4 p-4 ${
                  selectedShip === ship.id 
                    ? 'border-[#a855f7] scale-105' 
                    : 'border-[#333] hover:border-[#666]'
                }`}
                style={{
                  background: selectedShip === ship.id 
                    ? 'linear-gradient(135deg, #1a0a2e 0%, #16213e 100%)' 
                    : 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
                  boxShadow: selectedShip === ship.id 
                    ? `0 0 30px rgba(168, 85, 247, 0.4), 0 0 60px ${ship.color}30` 
                    : 'none'
                }}
                data-testid={`ship-option-${ship.id}`}
              >
                {/* Selected indicator */}
                {selectedShip === ship.id && (
                  <div 
                    className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center border-2 bg-[#0a0a1a]"
                    style={{ borderColor: '#a855f7' }}
                  >
                    <span style={{ color: '#a855f7' }}>✓</span>
                  </div>
                )}

                {/* Ship Image */}
                <div 
                  className="flex justify-center items-center h-32 sm:h-40 mb-4"
                  style={{
                    background: 'radial-gradient(circle, #1a1a3e 0%, #0a0a1a 100%)'
                  }}
                >
                  <img 
                    src={ship.image} 
                    alt={ship.name}
                    className="max-h-full max-w-full object-contain"
                    style={{ 
                      imageRendering: 'pixelated',
                      filter: selectedShip === ship.id ? 'drop-shadow(0 0 10px rgba(168, 85, 247, 0.8))' : 'none'
                    }}
                  />
                </div>

                {/* Ship Name */}
                <h3 
                  className="text-sm sm:text-lg text-center mb-2"
                  style={{ 
                    fontFamily: 'Press Start 2P, cursive', 
                    color: ship.color,
                    textShadow: `0 0 10px ${ship.color}`
                  }}
                >
                  {ship.name}
                </h3>

                {/* Ship Description */}
                <p 
                  className="text-xs sm:text-sm text-center mb-4"
                  style={{ fontFamily: 'VT323, monospace', color: '#888' }}
                >
                  {ship.description}
                </p>

                {/* Stats */}
                <div className="space-y-2">
                  <StatBar label="SPEED" value={ship.stats.speed} color={ship.color} />
                  <StatBar label="SHIELDS" value={ship.stats.shields} color={ship.color} />
                  <StatBar label="FIREPOWER" value={ship.stats.firepower} color={ship.color} />
                  <StatBar label="SENSORS" value={ship.stats.sensors} color={ship.color} />
                </div>
              </div>
            ))}
          </div>

          {/* Selected Ship Details */}
          {selectedShipData && (
            <div 
              className="pixel-card mb-6"
              style={{ 
                borderColor: selectedShipData.color,
                background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)'
              }}
            >
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <img 
                  src={selectedShipData.image} 
                  alt={selectedShipData.name}
                  className="w-24 h-24 object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
                <div className="text-center sm:text-left">
                  <p 
                    className="text-xs mb-1"
                    style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}
                  >
                    SELECTED FLAGSHIP
                  </p>
                  <h3 
                    className="text-lg sm:text-xl"
                    style={{ 
                      fontFamily: 'Press Start 2P, cursive', 
                      color: selectedShipData.color,
                      textShadow: `0 0 10px ${selectedShipData.color}`
                    }}
                  >
                    {selectedShipData.name}
                  </h3>
                  <p 
                    className="text-sm mt-2"
                    style={{ fontFamily: 'VT323, monospace', color: '#888' }}
                  >
                    {selectedShipData.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Confirm Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="pixel-btn w-full"
            style={{ 
              background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', 
              color: '#fff' 
            }}
            data-testid="confirm-ship-button"
          >
            {saving ? 'LAUNCHING...' : '🚀 CONFIRM FLAGSHIP'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export { AVAILABLE_SHIPS };
export default ShipSelector;
