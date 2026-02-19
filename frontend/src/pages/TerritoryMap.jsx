import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Planet sprite types with pixel art styling
const PLANET_TYPES = [
  { id: 'ice', emoji: '🌐', color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.6)', name: 'ICE WORLD' },
  { id: 'lava', emoji: '🔴', color: '#ef4444', glow: 'rgba(239, 68, 68, 0.6)', name: 'LAVA WORLD' },
  { id: 'earth', emoji: '🌍', color: '#10b981', glow: 'rgba(16, 185, 129, 0.6)', name: 'TERRAN WORLD' },
  { id: 'desert', emoji: '🟠', color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.6)', name: 'DESERT WORLD' },
  { id: 'gas', emoji: '🟣', color: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.6)', name: 'GAS GIANT' },
  { id: 'toxic', emoji: '🟢', color: '#22c55e', glow: 'rgba(34, 197, 94, 0.6)', name: 'TOXIC WORLD' },
  { id: 'crystal', emoji: '💠', color: '#06b6d4', glow: 'rgba(6, 182, 212, 0.6)', name: 'CRYSTAL WORLD' },
  { id: 'volcanic', emoji: '🌋', color: '#dc2626', glow: 'rgba(220, 38, 38, 0.6)', name: 'VOLCANIC WORLD' },
];

// Star system data
const STAR_SYSTEMS = [
  { id: 'alpha_centauri', name: 'ALPHA CENTAURI', x: 400, y: 300, cost: 500, discovered: false },
  { id: 'proxima_b', name: 'PROXIMA B', x: 600, y: 450, cost: 800, discovered: false },
  { id: 'kepler_452b', name: 'KEPLER-452B', x: 350, y: 550, cost: 1200, discovered: false },
  { id: 'trappist_1e', name: 'TRAPPIST-1E', x: 750, y: 350, cost: 2000, discovered: false },
  { id: 'betelgeuse', name: 'BETELGEUSE', x: 500, y: 200, cost: 3500, discovered: false },
  { id: 'andromeda', name: 'ANDROMEDA', x: 850, y: 500, cost: 5000, discovered: false },
];

const TerritoryMap = ({ user, setUser }) => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const planetSpriteRef = useRef(null);
  const [offset, setOffset] = useState({ x: 200, y: 100 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedSystem, setSelectedSystem] = useState(null);
  const [systems, setSystems] = useState([]);
  const [hoveredSystem, setHoveredSystem] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [spritesLoaded, setSpritesLoaded] = useState(false);

  // Load planet sprite sheet
  useEffect(() => {
    const img = new Image();
    img.src = '/planets.png';
    img.onload = () => {
      planetSpriteRef.current = img;
      setSpritesLoaded(true);
    };
  }, []);

  useEffect(() => {
    // Generate random planets for each system
    const generatedSystems = STAR_SYSTEMS.map(sys => ({
      ...sys,
      planets: generateRandomPlanets(),
      discovered: user?.territories?.includes(sys.id) || false
    }));
    setSystems(generatedSystems);
  }, [user]);

  useEffect(() => {
    if (spritesLoaded) {
      drawMap();
    }
  }, [systems, offset, scale, selectedSystem, hoveredSystem, spritesLoaded]);

  const generateRandomPlanets = () => {
    const numPlanets = Math.floor(Math.random() * 4) + 2; // 2-5 planets
    // Planet sprite positions in the sprite sheet (approximate 64x64 tiles)
    const spritePositions = [
      { sx: 0, sy: 0 },     // Planet 1
      { sx: 64, sy: 0 },    // Planet 2
      { sx: 128, sy: 0 },   // Planet 3
      { sx: 192, sy: 0 },   // Planet 4
      { sx: 0, sy: 64 },    // Planet 5
      { sx: 64, sy: 64 },   // Planet 6
      { sx: 128, sy: 64 },  // Planet 7
      { sx: 192, sy: 64 },  // Planet 8
    ];
    
    return Array.from({ length: numPlanets }, (_, i) => {
      const randomType = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)];
      const randomSprite = spritePositions[Math.floor(Math.random() * spritePositions.length)];
      return {
        ...randomType,
        ...randomSprite,
        orbitRadius: 60 + (i * 40),
        orbitSpeed: 0.5 + (Math.random() * 0.5),
        size: 30 + Math.random() * 20
      };
    });
  };

  // Control functions
  const zoomIn = () => setScale(prev => Math.min(2, prev + 0.2));
  const zoomOut = () => setScale(prev => Math.max(0.5, prev - 0.2));
  const resetView = () => {
    setOffset({ x: 200, y: 100 });
    setScale(1);
  };
  const centerOnSystem = (system) => {
    setOffset({
      x: 700 - system.x,
      y: 450 - system.y
    });
    setSelectedSystem(system);
  };

  const drawMap = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw star field background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x + offset.x, 0);
      ctx.lineTo(x + offset.x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y + offset.y);
      ctx.lineTo(canvas.width, y + offset.y);
      ctx.stroke();
    }

    // Draw connections between nearby systems
    systems.forEach((sys1, i) => {
      systems.slice(i + 1).forEach(sys2 => {
        const dist = Math.hypot(sys1.x - sys2.x, sys1.y - sys2.y);
        if (dist < 300) {
          ctx.strokeStyle = 'rgba(96, 165, 250, 0.2)';
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(sys1.x * scale + offset.x, sys1.y * scale + offset.y);
          ctx.lineTo(sys2.x * scale + offset.x, sys2.y * scale + offset.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });
    });

    // Draw star systems
    systems.forEach((system) => {
      const x = system.x * scale + offset.x;
      const y = system.y * scale + offset.y;

      // Skip if off-screen
      if (x < -100 || x > canvas.width + 100 || y < -100 || y > canvas.height + 100) return;

      const isHovered = hoveredSystem?.id === system.id;
      const isSelected = selectedSystem?.id === system.id;

      // Draw fog of war for undiscovered systems
      if (!system.discovered) {
        ctx.fillStyle = 'rgba(10, 10, 26, 0.7)';
        ctx.beginPath();
        ctx.arc(x, y, 80 * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw orbital paths
      system.planets.forEach(planet => {
        ctx.strokeStyle = system.discovered ? 'rgba(168, 85, 247, 0.2)' : 'rgba(100, 100, 100, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, planet.orbitRadius * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Draw central star
      const starSize = (isHovered || isSelected) ? 12 : 8;
      ctx.shadowBlur = 20;
      ctx.shadowColor = system.discovered ? '#fbbf24' : '#666';
      ctx.fillStyle = system.discovered ? '#fbbf24' : '#444';
      ctx.beginPath();
      ctx.arc(x, y, starSize * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw planets
      const time = Date.now() / 1000;
      system.planets.forEach((planet, idx) => {
        const angle = time * planet.orbitSpeed + (idx * Math.PI / 2);
        const px = x + Math.cos(angle) * planet.orbitRadius * scale;
        const py = y + Math.sin(angle) * planet.orbitRadius * scale;

        if (system.discovered && planetSpriteRef.current) {
          // Draw planet from sprite sheet
          const planetSize = planet.size * scale;
          ctx.save();
          
          // Add glow for discovered planets
          ctx.shadowBlur = 15;
          ctx.shadowColor = planet.glow;
          
          // Draw the planet sprite
          ctx.drawImage(
            planetSpriteRef.current,
            planet.sx, planet.sy, 64, 64, // Source rectangle in sprite sheet
            px - planetSize / 2, py - planetSize / 2, planetSize, planetSize // Destination
          );
          
          ctx.shadowBlur = 0;
          ctx.restore();
        } else {
          // Draw unknown planet (grey circle for undiscovered)
          ctx.fillStyle = '#333';
          ctx.beginPath();
          ctx.arc(px, py, planet.size * scale * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

        // Planet emoji (if discovered)
        if (system.discovered && scale > 0.5) {
          ctx.font = `${planet.size * scale}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(planet.emoji, px, py);
        }
      });

      // Draw system name and status
      if (scale > 0.6) {
        ctx.fillStyle = system.discovered ? '#a855f7' : '#666';
        ctx.font = '14px "Press Start 2P", cursive';
        ctx.textAlign = 'center';
        ctx.fillText(system.name, x, y + 100 * scale);

        if (system.discovered) {
          ctx.fillStyle = '#10b981';
          ctx.font = '10px "VT323", monospace';
          ctx.fillText('✓ CLAIMED', x, y + 120 * scale);
        } else {
          ctx.fillStyle = '#f59e0b';
          ctx.font = '10px "VT323", monospace';
          ctx.fillText(`${system.cost} DXC`, x, y + 120 * scale);
        }
      }

      // Hover/selection indicator
      if (isHovered || isSelected) {
        ctx.strokeStyle = isSelected ? '#a855f7' : '#60a5fa';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.arc(x, y, 90 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  };

  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked on a system
    const clickedSystem = systems.find(sys => {
      const sx = sys.x * scale + offset.x;
      const sy = sys.y * scale + offset.y;
      const dist = Math.hypot(x - sx, y - sy);
      return dist < 90 * scale;
    });

    if (clickedSystem) {
      setSelectedSystem(clickedSystem);
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    }
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check hover
    const hovered = systems.find(sys => {
      const sx = sys.x * scale + offset.x;
      const sy = sys.y * scale + offset.y;
      const dist = Math.hypot(x - sx, y - sy);
      return dist < 90 * scale;
    });
    setHoveredSystem(hovered);

    if (isDragging) {
      setOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale(prev => Math.max(0.5, Math.min(2, prev * delta)));
  };

  const claimSystem = async () => {
    if (!selectedSystem || selectedSystem.discovered) return;

    try {
      const response = await axios.post(`${API}/game/territory/claim`, {
        territory_id: selectedSystem.id
      });

      toast.success(response.data.message);

      // Update systems
      setSystems(prev => prev.map(sys =>
        sys.id === selectedSystem.id ? { ...sys, discovered: true } : sys
      ));

      // Refresh user data
      const userResponse = await axios.get(`${API}/auth/me`);
      setUser(userResponse.data);

      setSelectedSystem(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim system');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <Navigation user={user} />

      <div className="relative z-10 h-screen flex">
        {/* Main Map */}
        <div className="flex-1 relative">
          <canvas
            ref={canvasRef}
            width={1400}
            height={900}
            className="cursor-move"
            style={{ width: '100%', height: '100%' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          />

          {/* Top Controls Bar */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            {/* Left: System List */}
            <div className="pixel-card p-3" style={{ borderColor: '#a855f7', maxWidth: '300px' }}>
              <p className="text-sm mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>STAR SYSTEMS</p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {systems.map(sys => (
                  <button
                    key={sys.id}
                    onClick={() => centerOnSystem(sys)}
                    className="w-full text-left px-2 py-1 text-xs hover:bg-[#a855f7] hover:bg-opacity-20 transition-colors border-2 border-transparent"
                    style={{ 
                      fontFamily: 'VT323, monospace',
                      borderColor: selectedSystem?.id === sys.id ? '#a855f7' : 'transparent',
                      color: sys.discovered ? '#10b981' : '#666'
                    }}
                  >
                    {sys.discovered ? '✓' : '?'} {sys.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Center: Title & Help */}
            <div className="text-center">
              <h1 className="text-2xl mb-2" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                STAR MAP
              </h1>
              <button
                onClick={() => setShowHelp(!showHelp)}
                className="pixel-btn text-xs"
                style={{ background: '#60a5fa', color: '#000' }}
              >
                {showHelp ? 'HIDE' : 'SHOW'} HELP
              </button>
            </div>

            {/* Right: Resources */}
            <div className="pixel-card p-3" style={{ borderColor: '#60a5fa' }}>
              <p className="text-xs mb-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>YOUR BALANCE</p>
              <p className="text-xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
                {user?.balance?.coins || 0} DXC
              </p>
              <p className="text-xs mt-1" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>
                {systems.filter(s => s.discovered).length} / {systems.length} EXPLORED
              </p>
            </div>
          </div>

          {/* Help Overlay */}
          {showHelp && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 z-20">
              <div className="pixel-card p-6 max-w-2xl" style={{ borderColor: '#a855f7' }}>
                <h2 className="text-xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                  HOW TO NAVIGATE
                </h2>
                <div className="space-y-3" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                  <p>🖱️ <strong>DRAG MAP:</strong> Click and drag to pan around</p>
                  <p>🔍 <strong>ZOOM:</strong> Use scroll wheel or buttons below</p>
                  <p>🎯 <strong>SELECT SYSTEM:</strong> Click on any star system</p>
                  <p>📍 <strong>QUICK JUMP:</strong> Click system name in list to center</p>
                  <p>✨ <strong>CLAIM SYSTEM:</strong> Select and click EXPLORE button</p>
                  <p>🌍 <strong>PLANETS:</strong> Each system has unique random planets</p>
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  className="pixel-btn mt-6 w-full"
                  style={{ background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', color: '#fff' }}
                >
                  GOT IT!
                </button>
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
            <button
              onClick={zoomOut}
              className="pixel-btn"
              style={{ background: '#fbbf24', color: '#000', width: '60px', height: '60px', fontSize: '24px' }}
            >
              -
            </button>
            
            <div className="pixel-card px-6 py-3" style={{ borderColor: '#fbbf24' }}>
              <p className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive' }}>
                {Math.round(scale * 100)}%
              </p>
            </div>
            
            <button
              onClick={zoomIn}
              className="pixel-btn"
              style={{ background: '#fbbf24', color: '#000', width: '60px', height: '60px', fontSize: '24px' }}
            >
              +
            </button>
            
            <button
              onClick={resetView}
              className="pixel-btn"
              style={{ background: '#10b981', color: '#fff' }}
            >
              RESET VIEW
            </button>
          </div>

          {/* Hover Tooltip */}
          {hoveredSystem && !selectedSystem && (
            <div 
              className="absolute pixel-card p-3 pointer-events-none"
              style={{ 
                left: '50%',
                top: '20%',
                transform: 'translateX(-50%)',
                borderColor: '#a855f7',
                background: 'rgba(26, 26, 46, 0.95)'
              }}
            >
              <p className="text-lg mb-1" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
                {hoveredSystem.name}
              </p>
              <p className="text-sm" style={{ fontFamily: 'VT323, monospace', color: hoveredSystem.discovered ? '#10b981' : '#fbbf24' }}>
                {hoveredSystem.discovered ? '✓ CLAIMED' : `${hoveredSystem.cost} DXC TO EXPLORE`}
              </p>
              <p className="text-xs mt-1" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>
                CLICK TO VIEW DETAILS
              </p>
            </div>
          )}
        </div>

        {/* Side Panel */}
        {selectedSystem && (
          <div className="w-96 pixel-card m-4" style={{ borderColor: '#a855f7', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 className="text-xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
              {selectedSystem.name}
            </h2>

            {/* System Status */}
            <div className="mb-4 p-3 border-2" style={{ borderColor: selectedSystem.discovered ? '#10b981' : '#f59e0b' }}>
              <p className="text-sm" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
                STATUS: {selectedSystem.discovered ? '✓ CLAIMED' : '? UNEXPLORED'}
              </p>
              {!selectedSystem.discovered && (
                <p className="text-sm mt-2" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
                  COST: {selectedSystem.cost} DOXACOIN
                </p>
              )}
            </div>

            {/* Planets */}
            <h3 className="text-md mb-3" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
              PLANETARY BODIES
            </h3>
            <div className="space-y-3 mb-6">
              {selectedSystem.planets.map((planet, idx) => (
                <div key={idx} className="p-3 border-2" style={{ borderColor: selectedSystem.discovered ? planet.color : '#444' }}>
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedSystem.discovered ? planet.emoji : '❓'}</span>
                    <div className="flex-1">
                      <p className="text-sm" style={{ fontFamily: 'VT323, monospace', fontSize: '16px', color: selectedSystem.discovered ? planet.color : '#666' }}>
                        {selectedSystem.discovered ? planet.name : '???'}
                      </p>
                      <p className="text-xs" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>
                        ORBIT: {Math.round(planet.orbitRadius)} AU
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            {!selectedSystem.discovered && (
              <button
                onClick={claimSystem}
                disabled={user?.balance?.coins < selectedSystem.cost}
                className="pixel-btn w-full"
                style={{
                  background: user?.balance?.coins >= selectedSystem.cost
                    ? 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)'
                    : '#444',
                  color: '#fff'
                }}
                data-testid={`claim-${selectedSystem.id}-button`}
              >
                EXPLORE & CLAIM
              </button>
            )}

            {selectedSystem.discovered && (
              <div className="text-center p-4 border-2 border-[#10b981]">
                <p className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#10b981' }}>
                  SYSTEM SECURED
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TerritoryMap;
