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
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedSystem, setSelectedSystem] = useState(null);
  const [systems, setSystems] = useState([]);
  const [hoveredSystem, setHoveredSystem] = useState(null);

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
    drawMap();
  }, [systems, offset, scale, selectedSystem, hoveredSystem]);

  const generateRandomPlanets = () => {
    const numPlanets = Math.floor(Math.random() * 4) + 2; // 2-5 planets
    return Array.from({ length: numPlanets }, (_, i) => {
      const randomType = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)];
      return {
        ...randomType,
        orbitRadius: 60 + (i * 40),
        orbitSpeed: 0.5 + (Math.random() * 0.5),
        size: 20 + Math.random() * 15
      };
    });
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

        // Planet glow
        if (system.discovered) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = planet.glow;
        }

        // Planet body
        ctx.fillStyle = system.discovered ? planet.color : '#333';
        ctx.beginPath();
        ctx.arc(px, py, planet.size * scale * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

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

          {/* Controls */}
          <div className="absolute top-4 left-4 space-y-2">
            <div className="pixel-card p-3" style={{ borderColor: '#a855f7' }}>
              <p className="text-xs mb-2" style={{ fontFamily: 'VT323, monospace', color: '#a855f7' }}>CONTROLS</p>
              <p className="text-xs" style={{ fontFamily: 'VT323, monospace' }}>DRAG: PAN MAP</p>
              <p className="text-xs" style={{ fontFamily: 'VT323, monospace' }}>SCROLL: ZOOM</p>
              <p className="text-xs" style={{ fontFamily: 'VT323, monospace' }}>CLICK: SELECT</p>
            </div>

            <div className="pixel-card p-3" style={{ borderColor: '#60a5fa' }}>
              <p className="text-xs" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>YOUR DOXACOIN: {user?.balance?.coins || 0}</p>
            </div>
          </div>

          {/* Zoom indicator */}
          <div className="absolute top-4 right-4">
            <div className="pixel-card p-3" style={{ borderColor: '#fbbf24' }}>
              <p className="text-xs" style={{ fontFamily: 'VT323, monospace' }}>ZOOM: {Math.round(scale * 100)}%</p>
            </div>
          </div>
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
