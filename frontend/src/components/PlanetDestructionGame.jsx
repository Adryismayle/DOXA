import { useState, useEffect, useRef, useCallback } from "react";

const PlanetDestructionGame = ({ onGameEnd }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const planetImageRef = useRef(null);
  const [gameState, setGameState] = useState('playing'); // playing, won, lost
  const [health, setHealth] = useState(100);
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [damageEffects, setDamageEffects] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ width: 700, height: 600 });
  const [isMobile, setIsMobile] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const gameRef = useRef({
    planet: { x: 350, y: 300, radius: 120 },
    particles: [],
    cracks: [],
    animationId: null,
    explosionPhase: 0,
    shakeIntensity: 0,
    scale: 1,
    rotation: 0
  });

  // Load planet image
  useEffect(() => {
    const img = new Image();
    img.src = '/target-planet.png';
    img.onload = () => {
      planetImageRef.current = img;
      setImageLoaded(true);
    };
  }, []);

  // Detect mobile and set canvas size
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth - 32; // padding
        const maxWidth = Math.min(containerWidth, 700);
        const scale = maxWidth / 700;
        const newHeight = 600 * scale;
        
        setCanvasSize({ width: maxWidth, height: newHeight });
        gameRef.current.scale = scale;
        gameRef.current.planet = {
          x: 350 * scale,
          y: 300 * scale,
          radius: 120 * scale
        };
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;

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
  }, [gameState, canvasSize, imageLoaded]);

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    draw(ctx);

    gameRef.current.animationId = requestAnimationFrame(gameLoop);
  };

  // Handle both click and touch
  const handleInteraction = useCallback((clientX, clientY) => {
    if (gameState !== 'playing' || health <= 0) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasSize.width / rect.width;
    const scaleY = canvasSize.height / rect.height;
    
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const game = gameRef.current;
    const dx = x - game.planet.x;
    const dy = y - game.planet.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Check if click/tap is on planet
    if (distance <= game.planet.radius) {
      const damage = 2; // 2% damage per click
      const newHealth = Math.max(0, health - damage);
      setHealth(newHealth);
      setClicks(prev => prev + 1);

      // Add damage effect
      const effectId = Date.now() + Math.random();
      setDamageEffects(prev => [...prev, { x, y, id: effectId }]);
      setTimeout(() => {
        setDamageEffects(prev => prev.filter(e => e.id !== effectId));
      }, 300);

      // Add crack
      game.cracks.push({
        x: dx,
        y: dy,
        angle: Math.random() * Math.PI * 2,
        length: (20 + Math.random() * 40) * game.scale
      });

      // Add particles
      for (let i = 0; i < 5; i++) {
        game.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 8 * game.scale,
          vy: (Math.random() - 0.5) * 8 * game.scale,
          life: 30,
          color: ['#ff6b4a', '#ffa500', '#ffff00', '#ff006e'][Math.floor(Math.random() * 4)]
        });
      }

      // Screen shake
      game.shakeIntensity = 5 * game.scale;

      // Vibrate on mobile
      if (navigator.vibrate) {
        navigator.vibrate(30);
      }

      // Check win condition
      if (newHealth <= 0) {
        game.explosionPhase = 1;
        setGameState('won');
        if (navigator.vibrate) {
          navigator.vibrate([100, 50, 100, 50, 200]);
        }
      }
    }
  }, [gameState, health, canvasSize]);

  const handleClick = (e) => {
    handleInteraction(e.clientX, e.clientY);
  };

  const handleTouch = (e) => {
    e.preventDefault();
    const touch = e.touches[0] || e.changedTouches[0];
    if (touch) {
      handleInteraction(touch.clientX, touch.clientY);
    }
  };

  const draw = (ctx) => {
    const game = gameRef.current;
    const scale = game.scale;

    // Clear canvas
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

    // Draw stars
    for (let i = 0; i < 100; i++) {
      const x = (i * 137) % canvasSize.width;
      const y = (i * 193) % canvasSize.height;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + Math.random() * 0.3})`;
      ctx.fillRect(x, y, 2 * scale, 2 * scale);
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
      p.vy += 0.2 * scale; // gravity
      p.life--;

      if (p.life > 0) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.fillRect(p.x - 3 * scale, p.y - 3 * scale, 6 * scale, 6 * scale);
        ctx.globalAlpha = 1;
        return true;
      }
      return false;
    });

    // Draw damage effects
    const fontSize = Math.max(16, 24 * scale);
    ctx.font = `bold ${fontSize}px "Press Start 2P"`;
    ctx.textAlign = 'center';
    damageEffects.forEach(effect => {
      ctx.fillStyle = '#ff006e';
      ctx.fillText('-2%', effect.x, effect.y - 20 * scale);
    });
  };

  const drawPlanet = (ctx, game, currentHealth) => {
    const planet = game.planet;
    const scale = game.scale;
    const healthPercent = currentHealth / 100;
    
    ctx.save();
    
    // Slow rotation
    game.rotation += 0.002;
    
    // Outer glow based on health
    const glowColor = healthPercent > 0.7 ? 'rgba(0, 255, 159, 0.3)' : 
                      healthPercent > 0.4 ? 'rgba(255, 165, 0, 0.4)' : 
                      'rgba(255, 0, 110, 0.5)';
    
    const gradient = ctx.createRadialGradient(
      planet.x, planet.y, planet.radius * 0.8,
      planet.x, planet.y, planet.radius * 1.4
    );
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(0.5, glowColor);
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Draw the planet sprite with rotation
    if (planetImageRef.current) {
      ctx.translate(planet.x, planet.y);
      ctx.rotate(game.rotation);
      
      const size = planet.radius * 2;
      
      // Apply damage tint as health decreases
      if (healthPercent < 0.7) {
        ctx.globalAlpha = 1;
        ctx.drawImage(
          planetImageRef.current,
          -size / 2,
          -size / 2,
          size,
          size
        );
        
        // Damage overlay
        ctx.globalCompositeOperation = 'source-atop';
        const damageIntensity = (0.7 - healthPercent) / 0.7;
        ctx.fillStyle = `rgba(255, ${Math.floor(100 - damageIntensity * 100)}, 0, ${damageIntensity * 0.5})`;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        ctx.drawImage(
          planetImageRef.current,
          -size / 2,
          -size / 2,
          size,
          size
        );
      }
      
      ctx.rotate(-game.rotation);
      ctx.translate(-planet.x, -planet.y);
    }

    // Draw cracks on low health
    if (healthPercent < 0.5) {
      ctx.strokeStyle = '#ff006e';
      ctx.lineWidth = 3 * scale;
      ctx.shadowColor = '#ff006e';
      ctx.shadowBlur = 10;
      game.cracks.forEach(crack => {
        ctx.beginPath();
        ctx.moveTo(planet.x + crack.x, planet.y + crack.y);
        ctx.lineTo(
          planet.x + crack.x + Math.cos(crack.angle) * crack.length,
          planet.y + crack.y + Math.sin(crack.angle) * crack.length
        );
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
    }

    // Fire particles at low health
    if (healthPercent < 0.3) {
      for (let i = 0; i < 3; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = planet.radius * (0.8 + Math.random() * 0.3);
        const x = planet.x + Math.cos(angle) * dist;
        const y = planet.y + Math.sin(angle) * dist;
        
        ctx.fillStyle = Math.random() > 0.5 ? '#ff6b4a' : '#ffa500';
        ctx.beginPath();
        ctx.arc(x, y, (4 + Math.random() * 6) * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };

  const drawExplosion = (ctx, game) => {
    const planet = game.planet;
    const scale = game.scale;
    game.explosionPhase += 0.05;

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

    if (game.explosionPhase < 2) {
      for (let i = 0; i < 50; i++) {
        const angle = (i / 50) * Math.PI * 2;
        const dist = planet.radius * game.explosionPhase * 2;
        const x = planet.x + Math.cos(angle) * dist;
        const y = planet.y + Math.sin(angle) * dist;
        
        ctx.fillStyle = i % 2 === 0 ? '#ff6b4a' : '#ffff00';
        ctx.fillRect(x - 4 * scale, y - 4 * scale, 8 * scale, 8 * scale);
      }
    }
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      
      const timeBonus = timeLeft * 10;
      const clickPenalty = Math.max(0, clicks - 50) * 2;
      const finalScore = Math.max(0, 1000 + timeBonus - clickPenalty);
      
      setTimeout(() => {
        onGameEnd(finalScore, gameState === 'won');
      }, 3000);
    }
  }, [gameState]);

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full max-w-3xl mx-auto px-2">
      {/* Game info */}
      <div className="flex justify-between w-full mb-2 sm:mb-4 px-2 flex-wrap gap-2">
        <div className="text-xs sm:text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ff006e' }}>
          HP: {health}%
        </div>
        <div className="text-xs sm:text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}>
          ⏱️ {timeLeft}s
        </div>
        <div className="text-xs sm:text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#60a5fa' }}>
          TAPS: {clicks}
        </div>
      </div>

      {/* Health bar */}
      <div className="w-full mb-2 sm:mb-4 px-2">
        <div className="h-6 sm:h-8 bg-[#1a1a2e] border-4 border-[#a855f7] relative overflow-hidden">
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
            <p className="text-sm sm:text-xl" style={{ fontFamily: 'Press Start 2P, cursive', color: '#fff', textShadow: '2px 2px 0 #000' }}>
              {health}%
            </p>
          </div>
        </div>
      </div>

      {/* Game canvas */}
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="border-4 cursor-crosshair touch-none"
        style={{ 
          borderColor: '#a855f7',
          background: '#0a0a1a',
          imageRendering: 'pixelated',
          maxWidth: '100%'
        }}
        onClick={handleClick}
        onTouchStart={handleTouch}
      />

      {/* Instructions */}
      <div className="mt-4 text-center px-2" style={{ fontFamily: 'VT323, monospace' }}>
        <p className="text-base sm:text-xl" style={{ color: '#ff006e' }}>
          {isMobile ? '👆 TAP THE PLANET RAPIDLY!' : '🖱️ CLICK THE PLANET TO DESTROY IT!'}
        </p>
        <p className="text-sm sm:text-lg" style={{ color: '#fbbf24' }}>
          ⏱️ DESTROY IT BEFORE TIME RUNS OUT!
        </p>
      </div>

      {/* Tap hint for mobile */}
      {isMobile && gameState === 'playing' && (
        <div className="mt-4 animate-pulse">
          <p className="text-lg" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
            TAP! TAP! TAP!
          </p>
        </div>
      )}

      {/* Game Over / Win overlay */}
      {gameState !== 'playing' && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50 p-4">
          <div className="pixel-card p-4 sm:p-8 text-center max-w-sm w-full" style={{ borderColor: '#a855f7' }}>
            <h2 
              className="text-xl sm:text-4xl mb-4"
              style={{ 
                fontFamily: 'Press Start 2P, cursive', 
                color: gameState === 'won' ? '#00ff9f' : '#ff006e' 
              }}
            >
              {gameState === 'won' ? 'DESTROYED!' : 'TIME\'S UP!'}
            </h2>
            {gameState === 'won' ? (
              <>
                <p className="text-lg sm:text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                  TAPS: {clicks} | TIME: {timeLeft}s
                </p>
                <p className="text-base sm:text-xl mb-4" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
                  SCORE: {Math.max(0, 1000 + timeLeft * 10 - Math.max(0, clicks - 50) * 2)}
                </p>
              </>
            ) : (
              <p className="text-lg sm:text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                PLANET SURVIVED!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanetDestructionGame;
