import { useState, useEffect, useRef } from "react";

const PlanetDestructionGame = ({ onGameEnd }) => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('playing'); // playing, won, lost
  const [health, setHealth] = useState(100);
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [damageEffects, setDamageEffects] = useState([]);
  const gameRef = useRef({
    planet: { x: 350, y: 300, radius: 120 },
    particles: [],
    cracks: [],
    animationId: null,
    explosionPhase: 0,
    shakeIntensity: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    gameRef.current.animationId = requestAnimationFrame(gameLoop);

    // Timer countdown
    const timerInterval = setInterval(() => {
      if (gameState === 'playing') {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('lost');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      clearInterval(timerInterval);
    };
  }, [gameState]);

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    draw(ctx);

    gameRef.current.animationId = requestAnimationFrame(gameLoop);
  };

  const handleClick = (e) => {
    if (gameState !== 'playing' || health <= 0) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const game = gameRef.current;
    const dx = x - game.planet.x;
    const dy = y - game.planet.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Check if click is on planet
    if (distance <= game.planet.radius) {
      const damage = 2; // 2% damage per click
      const newHealth = Math.max(0, health - damage);
      setHealth(newHealth);
      setClicks(prev => prev + 1);

      // Add damage effect
      setDamageEffects(prev => [...prev, { x, y, id: Date.now() }]);
      setTimeout(() => {
        setDamageEffects(prev => prev.filter(e => e.id !== Date.now()));
      }, 300);

      // Add crack
      game.cracks.push({
        x: dx,
        y: dy,
        angle: Math.random() * Math.PI * 2,
        length: 20 + Math.random() * 40
      });

      // Add particles
      for (let i = 0; i < 5; i++) {
        game.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          life: 30,
          color: ['#ff6b4a', '#ffa500', '#ffff00', '#ff006e'][Math.floor(Math.random() * 4)]
        });
      }

      // Screen shake
      game.shakeIntensity = 5;

      // Check win condition
      if (newHealth <= 0) {
        game.explosionPhase = 1;
        setGameState('won');
      }
    }
  };

  const draw = (ctx) => {
    const game = gameRef.current;

    // Clear canvas
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, 700, 600);

    // Draw stars
    for (let i = 0; i < 100; i++) {
      const x = (i * 137) % 700;
      const y = (i * 193) % 600;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + Math.random() * 0.3})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Apply screen shake
    if (game.shakeIntensity > 0) {
      ctx.save();
      ctx.translate(
        (Math.random() - 0.5) * game.shakeIntensity,
        (Math.random() - 0.5) * game.shakeIntensity
      );
      game.shakeIntensity *= 0.9;
    }

    // Draw planet or explosion
    if (gameState === 'won' && game.explosionPhase > 0) {
      drawExplosion(ctx, game);
    } else {
      drawPlanet(ctx, game, health);
    }

    if (game.shakeIntensity > 0) {
      ctx.restore();
    }

    // Draw particles
    game.particles = game.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2; // gravity
      p.life--;

      if (p.life > 0) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
        ctx.globalAlpha = 1;
        return true;
      }
      return false;
    });

    // Draw damage effects
    damageEffects.forEach(effect => {
      ctx.fillStyle = '#ff006e';
      ctx.font = 'bold 24px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.fillText('-2%', effect.x, effect.y - 20);
    });
  };

  const drawPlanet = (ctx, game, currentHealth) => {
    const planet = game.planet;
    
    // Planet base colors based on health
    const healthPercent = currentHealth / 100;
    const baseColor = healthPercent > 0.7 ? '#e8744f' : 
                     healthPercent > 0.4 ? '#ff4500' : 
                     '#8b0000';
    
    // Planet body - layered circles for depth
    ctx.save();
    
    // Outer glow
    const gradient = ctx.createRadialGradient(
      planet.x, planet.y, planet.radius * 0.5,
      planet.x, planet.y, planet.radius * 1.2
    );
    gradient.addColorStop(0, baseColor);
    gradient.addColorStop(0.7, '#4a0000');
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius * 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Main planet body
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
    ctx.fill();

    // Surface details - darker spots
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const dist = planet.radius * 0.4;
      const size = 15 + Math.random() * 15;
      ctx.beginPath();
      ctx.arc(
        planet.x + Math.cos(angle) * dist,
        planet.y + Math.sin(angle) * dist,
        size,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Lava flows - orange/yellow streaks
    ctx.strokeStyle = '#ffa500';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + Date.now() * 0.0001;
      ctx.beginPath();
      ctx.arc(
        planet.x,
        planet.y,
        planet.radius * 0.7,
        angle,
        angle + 0.5
      );
      ctx.stroke();
    }

    // Draw cracks
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    game.cracks.forEach(crack => {
      ctx.beginPath();
      ctx.moveTo(planet.x + crack.x, planet.y + crack.y);
      ctx.lineTo(
        planet.x + crack.x + Math.cos(crack.angle) * crack.length,
        planet.y + crack.y + Math.sin(crack.angle) * crack.length
      );
      ctx.stroke();
    });

    // Highlight/shine
    const highlight = ctx.createRadialGradient(
      planet.x - 30, planet.y - 30, 10,
      planet.x - 30, planet.y - 30, 60
    );
    highlight.addColorStop(0, 'rgba(255, 200, 100, 0.4)');
    highlight.addColorStop(1, 'transparent');
    ctx.fillStyle = highlight;
    ctx.beginPath();
    ctx.arc(planet.x - 30, planet.y - 30, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawExplosion = (ctx, game) => {
    const planet = game.planet;
    game.explosionPhase += 0.05;

    // Multiple explosion rings
    for (let i = 0; i < 5; i++) {
      const phase = game.explosionPhase - i * 0.2;
      if (phase > 0) {
        const radius = planet.radius * (1 + phase * 2);
        const alpha = Math.max(0, 1 - phase);
        
        ctx.fillStyle = `rgba(255, ${100 - i * 20}, 0, ${alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(planet.x, planet.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Explosion particles
    if (game.explosionPhase < 2) {
      for (let i = 0; i < 50; i++) {
        const angle = (i / 50) * Math.PI * 2;
        const dist = planet.radius * game.explosionPhase * 2;
        const x = planet.x + Math.cos(angle) * dist;
        const y = planet.y + Math.sin(angle) * dist;
        
        ctx.fillStyle = i % 2 === 0 ? '#ff6b4a' : '#ffff00';
        ctx.fillRect(x - 4, y - 4, 8, 8);
      }
    }
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      
      // Calculate score based on time and clicks
      const timeBonus = timeLeft * 10;
      const clickPenalty = Math.max(0, clicks - 50) * 2; // Penalty for taking too many clicks
      const finalScore = Math.max(0, 1000 + timeBonus - clickPenalty);
      
      setTimeout(() => {
        onGameEnd(finalScore, gameState === 'won');
      }, 3000);
    }
  }, [gameState]);

  return (
    <div className="flex flex-col items-center">
      {/* Game info */}
      <div className="flex justify-between w-full mb-4 px-4">
        <div className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ff006e' }}>
          HEALTH: {health}%
        </div>
        <div className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}>
          TIME: {timeLeft}s
        </div>
        <div className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
          CLICKS: {clicks}
        </div>
      </div>

      {/* Health bar */}
      <div className="w-full mb-4 px-4">
        <div className="h-8 bg-[#1a1a2e] border-4 border-[#a855f7] relative overflow-hidden">
          <div 
            className="h-full transition-all duration-150"
            style={{ 
              width: `${health}%`,
              background: `linear-gradient(90deg, 
                ${health > 70 ? '#00ff9f' : health > 40 ? '#fbbf24' : '#ff006e'} 0%, 
                ${health > 70 ? '#00ffaa' : health > 40 ? '#ff8800' : '#ff0000'} 100%)`
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fff', textShadow: '2px 2px 0 #000' }}>
              {health}%
            </p>
          </div>
        </div>
      </div>

      {/* Game canvas */}
      <canvas
        ref={canvasRef}
        width={700}
        height={600}
        className="border-4 cursor-crosshair"
        style={{ 
          borderColor: '#a855f7',
          background: '#0a0a1a',
          imageRendering: 'pixelated'
        }}
        onClick={handleClick}
      />

      {/* Instructions */}
      <div className="mt-4 text-center" style={{ fontFamily: 'VT323, monospace', fontSize: '20px' }}>
        <p style={{ color: '#ff006e' }}>🖱️ CLICK THE PLANET TO DESTROY IT!</p>
        <p style={{ color: '#fbbf24' }}>⏱️ DESTROY IT BEFORE TIME RUNS OUT!</p>
      </div>

      {/* Game Over / Win overlay */}
      {gameState !== 'playing' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-20">
          <div className="pixel-card p-8 text-center" style={{ borderColor: '#a855f7' }}>
            <h2 
              className="text-4xl mb-4"
              style={{ 
                fontFamily: 'Press Start 2P, cursive', 
                color: gameState === 'won' ? '#00ff9f' : '#ff006e' 
              }}
            >
              {gameState === 'won' ? 'PLANET DESTROYED!' : 'TIME\'S UP!'}
            </h2>
            {gameState === 'won' ? (
              <>
                <p className="text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                  CLICKS: {clicks} | TIME LEFT: {timeLeft}s
                </p>
                <p className="text-xl mb-4" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
                  SCORE: {Math.max(0, 1000 + timeLeft * 10 - Math.max(0, clicks - 50) * 2)}
                </p>
              </>
            ) : (
              <p className="text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                PLANET SURVIVED! TRY AGAIN!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanetDestructionGame;
