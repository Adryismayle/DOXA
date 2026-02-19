import { AVAILABLE_SHIPS } from "@/components/ShipSelector";

const ShipView = ({ ship, userName }) => {
  // Get ship data from AVAILABLE_SHIPS or use default
  const shipData = ship?.id 
    ? AVAILABLE_SHIPS.find(s => s.id === ship.id) || AVAILABLE_SHIPS[0]
    : AVAILABLE_SHIPS[0];

  return (
    <div 
      className="relative w-full h-64 sm:h-72 pixel-card glow-pulse"
      style={{
        borderColor: shipData.color || '#a855f7',
        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
        overflow: 'hidden'
      }}
    >
      {/* Space Background */}
      <div className="absolute inset-0">
        {/* Stars */}
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white"
            style={{
              width: Math.random() > 0.7 ? '2px' : '1px',
              height: Math.random() > 0.7 ? '2px' : '1px',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.3 + Math.random() * 0.7,
              animation: `blink ${2 + Math.random() * 3}s infinite`
            }}
          />
        ))}
        
        {/* Nebula effect */}
        <div 
          className="absolute w-64 h-64 rounded-full opacity-20"
          style={{
            background: `radial-gradient(circle, ${shipData.color}40 0%, transparent 70%)`,
            right: '-20%',
            top: '-20%',
            filter: 'blur(30px)'
          }}
        />
        
        {/* Another nebula */}
        <div 
          className="absolute w-48 h-48 rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, #3b82f680 0%, transparent 70%)',
            left: '-10%',
            bottom: '-20%',
            filter: 'blur(20px)'
          }}
        />

        {/* Distant planets */}
        <div 
          className="absolute w-16 h-16 rounded-full"
          style={{
            right: '10%',
            top: '15%',
            background: 'radial-gradient(circle at 30% 30%, #a855f7, #6b21a8)',
            boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)',
            opacity: 0.8
          }}
        />
        
        <div 
          className="absolute w-8 h-8 rounded-full"
          style={{
            left: '15%',
            top: '25%',
            background: 'radial-gradient(circle at 30% 30%, #60a5fa, #1e40af)',
            boxShadow: '0 0 10px rgba(96, 165, 250, 0.4)',
            opacity: 0.6
          }}
        />
      </div>

      {/* HUD Frame */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top HUD */}
        <div 
          className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-4"
          style={{ 
            background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)'
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full blink" style={{ background: '#00ff9f' }} />
            <span 
              className="text-xs"
              style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}
            >
              SYSTEMS ONLINE
            </span>
          </div>
          <span 
            className="text-xs"
            style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}
          >
            SECTOR: UNKNOWN
          </span>
        </div>

        {/* Bottom HUD */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-12 flex items-center justify-between px-4"
          style={{ 
            background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, transparent 100%)'
          }}
        >
          <div>
            <span 
              className="text-xs"
              style={{ fontFamily: 'VT323, monospace', color: '#888' }}
            >
              FLAGSHIP
            </span>
            <p 
              className="text-sm"
              style={{ 
                fontFamily: 'Press Start 2P, cursive', 
                color: shipData.color,
                textShadow: `0 0 10px ${shipData.color}`
              }}
            >
              {shipData.name}
            </p>
          </div>
          
          <div className="text-right">
            <span 
              className="text-xs"
              style={{ fontFamily: 'VT323, monospace', color: '#888' }}
            >
              COMMANDER
            </span>
            <p 
              className="text-sm"
              style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
            >
              {userName}
            </p>
          </div>
        </div>

        {/* Side indicators */}
        <div className="absolute left-2 top-12 bottom-12 w-1 flex flex-col justify-between">
          {[...Array(6)].map((_, i) => (
            <div 
              key={i} 
              className="w-1 h-4"
              style={{ 
                background: i < 4 ? '#00ff9f' : '#333',
                boxShadow: i < 4 ? '0 0 5px #00ff9f' : 'none'
              }} 
            />
          ))}
        </div>
        
        <div className="absolute right-2 top-12 bottom-12 w-1 flex flex-col justify-between">
          {[...Array(6)].map((_, i) => (
            <div 
              key={i} 
              className="w-1 h-4"
              style={{ 
                background: i < 5 ? shipData.color : '#333',
                boxShadow: i < 5 ? `0 0 5px ${shipData.color}` : 'none'
              }} 
            />
          ))}
        </div>
      </div>

      {/* Ship Display - Centered */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="relative"
          style={{
            animation: 'float 3s ease-in-out infinite'
          }}
        >
          {/* Engine glow effect */}
          <div 
            className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-4 opacity-70"
            style={{
              background: `linear-gradient(90deg, ${shipData.color}00 0%, ${shipData.color} 100%)`,
              filter: 'blur(4px)',
              animation: 'pulse 1s ease-in-out infinite'
            }}
          />
          
          {/* Ship Image */}
          <img 
            src={ship?.image || shipData.image}
            alt={shipData.name}
            className="w-48 sm:w-64 h-auto"
            style={{ 
              imageRendering: 'pixelated',
              filter: `drop-shadow(0 0 20px ${shipData.color}80)`,
              transform: 'scaleX(-1)' // Face right
            }}
          />
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
};

export default ShipView;
