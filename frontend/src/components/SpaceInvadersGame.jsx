import { useState, useEffect, useRef, useCallback } from "react";

const SpaceInvadersGame = ({ onGameEnd }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [gameState, setGameState] = useState('playing'); // playing, won, lost
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [canvasSize, setCanvasSize] = useState({ width: 700, height: 600 });
  const [isMobile, setIsMobile] = useState(false);
  
  const gameRef = useRef({
    player: { x: 350, y: 520, width: 40, height: 30, speed: 5 },
    bullets: [],
    enemies: [],
    enemyBullets: [],
    keys: {},
    animationId: null,
    enemyDirection: 1,
    enemySpeed: 1,
    enemyDropDistance: 30,
    lastShot: 0,
    shootCooldown: 300,
    lastEnemyShot: 0,
    enemyShootCooldown: 1000,
    enemyMoveCounter: 0,
    enemyMoveDelay: 30,
    // Touch controls
    touchStartX: null,
    touchMoveX: null,
    scale: 1
  });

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
        
        // Adjust player position for new scale
        gameRef.current.player.y = 520 * scale;
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    initGame();
    
    // Keyboard controls
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      gameRef.current.keys[e.key] = true;
    };

    const handleKeyUp = (e) => {
      gameRef.current.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    gameRef.current.animationId = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
    };
  }, [canvasSize]);

  // Touch handlers for canvas swipe
  const handleTouchStart = useCallback((e) => {
    if (gameState !== 'playing') return;
    const touch = e.touches[0];
    gameRef.current.touchStartX = touch.clientX;
    gameRef.current.touchMoveX = touch.clientX;
  }, [gameState]);

  const handleTouchMove = useCallback((e) => {
    if (gameState !== 'playing' || gameRef.current.touchStartX === null) return;
    e.preventDefault();
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - gameRef.current.touchMoveX;
    gameRef.current.touchMoveX = touch.clientX;
    
    const game = gameRef.current;
    const scale = game.scale;
    const scaledWidth = canvasSize.width;
    
    // Move player based on swipe with sensitivity boost
    game.player.x += deltaX * 1.5;
    
    // Keep in bounds
    if (game.player.x < 0) game.player.x = 0;
    if (game.player.x > scaledWidth - (game.player.width * scale)) {
      game.player.x = scaledWidth - (game.player.width * scale);
    }
  }, [gameState, canvasSize]);

  const handleTouchEnd = useCallback((e) => {
    gameRef.current.touchStartX = null;
    gameRef.current.touchMoveX = null;
  }, []);

  // Tap to shoot
  const handleCanvasTap = useCallback((e) => {
    if (gameState !== 'playing') return;
    
    const game = gameRef.current;
    const scale = game.scale;
    const now = Date.now();
    
    if (now - game.lastShot > game.shootCooldown) {
      game.bullets.push({
        x: game.player.x + (game.player.width * scale) / 2 - 2 * scale,
        y: game.player.y,
        width: 4 * scale,
        height: 15 * scale,
        speed: 8 * scale
      });
      game.lastShot = now;
    }
  }, [gameState]);

  // On-screen button handlers
  const handleMoveLeft = useCallback(() => {
    if (gameState !== 'playing') return;
    gameRef.current.keys['ArrowLeft'] = true;
    setTimeout(() => { gameRef.current.keys['ArrowLeft'] = false; }, 100);
  }, [gameState]);

  const handleMoveRight = useCallback(() => {
    if (gameState !== 'playing') return;
    gameRef.current.keys['ArrowRight'] = true;
    setTimeout(() => { gameRef.current.keys['ArrowRight'] = false; }, 100);
  }, [gameState]);

  const handleShoot = useCallback(() => {
    if (gameState !== 'playing') return;
    const game = gameRef.current;
    const scale = game.scale;
    const now = Date.now();
    
    if (now - game.lastShot > game.shootCooldown) {
      game.bullets.push({
        x: game.player.x + (game.player.width * scale) / 2 - 2 * scale,
        y: game.player.y,
        width: 4 * scale,
        height: 15 * scale,
        speed: 8 * scale
      });
      game.lastShot = now;
    }
  }, [gameState]);

  // Continuous touch on buttons
  const handleButtonTouchStart = useCallback((direction) => {
    if (gameState !== 'playing') return;
    gameRef.current.keys[direction] = true;
  }, [gameState]);

  const handleButtonTouchEnd = useCallback((direction) => {
    gameRef.current.keys[direction] = false;
  }, []);

  const initGame = () => {
    const scale = gameRef.current.scale;
    const enemies = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 10; col++) {
        enemies.push({
          x: (60 + col * 60) * scale,
          y: (60 + row * 50) * scale,
          width: 40 * scale,
          height: 30 * scale,
          alive: true,
          type: row < 2 ? 'elite' : row < 4 ? 'soldier' : 'scout'
        });
      }
    }
    gameRef.current.enemies = enemies;
    gameRef.current.player.x = 350 * scale;
    gameRef.current.player.y = 520 * scale;
    gameRef.current.bullets = [];
    gameRef.current.enemyBullets = [];
  };

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    update();
    draw(ctx);
    gameRef.current.animationId = requestAnimationFrame(gameLoop);
  };

  const update = () => {
    const game = gameRef.current;
    const scale = game.scale;
    
    if (gameState !== 'playing') return;

    // Player movement
    if (game.keys['ArrowLeft'] && game.player.x > 0) {
      game.player.x -= game.player.speed * scale;
    }
    if (game.keys['ArrowRight'] && game.player.x < canvasSize.width - game.player.width * scale) {
      game.player.x += game.player.speed * scale;
    }

    // Player shooting (keyboard)
    const now = Date.now();
    if (game.keys[' '] && now - game.lastShot > game.shootCooldown) {
      game.bullets.push({
        x: game.player.x + (game.player.width * scale) / 2 - 2 * scale,
        y: game.player.y,
        width: 4 * scale,
        height: 15 * scale,
        speed: 8 * scale
      });
      game.lastShot = now;
    }

    // Update bullets
    game.bullets = game.bullets.filter(bullet => {
      bullet.y -= bullet.speed;
      return bullet.y > 0;
    });

    // Update enemy bullets
    game.enemyBullets = game.enemyBullets.filter(bullet => {
      bullet.y += bullet.speed;
      return bullet.y < canvasSize.height;
    });

    // Enemy movement
    game.enemyMoveCounter++;
    if (game.enemyMoveCounter >= game.enemyMoveDelay) {
      game.enemyMoveCounter = 0;
      
      let shouldDrop = false;
      const aliveEnemies = game.enemies.filter(e => e.alive);
      
      aliveEnemies.forEach(enemy => {
        enemy.x += game.enemyDirection * game.enemySpeed * scale;
        if (enemy.x <= 0 || enemy.x >= canvasSize.width - enemy.width) {
          shouldDrop = true;
        }
      });

      if (shouldDrop) {
        game.enemyDirection *= -1;
        aliveEnemies.forEach(enemy => {
          enemy.y += game.enemyDropDistance * scale;
          if (enemy.y >= game.player.y) {
            setGameState('lost');
          }
        });
      }
    }

    // Enemy shooting
    if (now - game.lastEnemyShot > game.enemyShootCooldown) {
      const aliveEnemies = game.enemies.filter(e => e.alive);
      if (aliveEnemies.length > 0) {
        const randomEnemy = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        game.enemyBullets.push({
          x: randomEnemy.x + randomEnemy.width / 2 - 2 * scale,
          y: randomEnemy.y + randomEnemy.height,
          width: 4 * scale,
          height: 12 * scale,
          speed: 4 * scale
        });
        game.lastEnemyShot = now;
      }
    }

    // Collision detection - player bullets vs enemies
    game.bullets.forEach((bullet, bIndex) => {
      game.enemies.forEach((enemy) => {
        if (enemy.alive && checkCollision(bullet, enemy)) {
          enemy.alive = false;
          game.bullets.splice(bIndex, 1);
          const points = enemy.type === 'elite' ? 30 : enemy.type === 'soldier' ? 20 : 10;
          setScore(prev => prev + points);
        }
      });
    });

    // Collision detection - enemy bullets vs player
    const playerRect = {
      x: game.player.x,
      y: game.player.y,
      width: game.player.width * scale,
      height: game.player.height * scale
    };
    
    game.enemyBullets.forEach((bullet, bIndex) => {
      if (checkCollision(bullet, playerRect)) {
        game.enemyBullets.splice(bIndex, 1);
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('lost');
          }
          return newLives;
        });
      }
    });

    // Check win condition
    const aliveEnemies = game.enemies.filter(e => e.alive);
    if (aliveEnemies.length === 0) {
      setGameState('won');
    }
  };

  const checkCollision = (rect1, rect2) => {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  };

  const draw = (ctx) => {
    const game = gameRef.current;
    const scale = game.scale;

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

    // Draw stars
    for (let i = 0; i < 50; i++) {
      const x = (i * 137) % canvasSize.width;
      const y = (i * 193) % canvasSize.height;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(x, y, 1, 1);
    }

    // Draw player
    drawPlayer(ctx, game.player, scale);

    // Draw bullets
    ctx.fillStyle = '#00ff9f';
    game.bullets.forEach(bullet => {
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    // Draw enemy bullets
    ctx.fillStyle = '#ff006e';
    game.enemyBullets.forEach(bullet => {
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    // Draw enemies
    game.enemies.forEach(enemy => {
      if (enemy.alive) {
        drawEnemy(ctx, enemy, scale);
      }
    });
  };

  const drawPlayer = (ctx, player, scale) => {
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(player.x + 15 * scale, player.y, 10 * scale, 20 * scale);
    ctx.fillRect(player.x, player.y + 15 * scale, 40 * scale, 8 * scale);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(player.x + 17 * scale, player.y + 5 * scale, 6 * scale, 8 * scale);
    ctx.fillStyle = '#00ff9f';
    ctx.fillRect(player.x + 17 * scale, player.y + 23 * scale, 6 * scale, 4 * scale);
  };

  const drawEnemy = (ctx, enemy, scale) => {
    const colors = { elite: '#ff006e', soldier: '#fbbf24', scout: '#a855f7' };
    ctx.fillStyle = colors[enemy.type];
    
    const s = scale;
    ctx.fillRect(enemy.x + 10 * s, enemy.y, 20 * s, 15 * s);
    ctx.fillRect(enemy.x + 5 * s, enemy.y + 8 * s, 30 * s, 12 * s);
    ctx.fillRect(enemy.x, enemy.y + 12 * s, 40 * s, 8 * s);
    
    ctx.fillStyle = '#000';
    ctx.fillRect(enemy.x + 12 * s, enemy.y + 10 * s, 4 * s, 4 * s);
    ctx.fillRect(enemy.x + 24 * s, enemy.y + 10 * s, 4 * s, 4 * s);
    
    ctx.fillStyle = colors[enemy.type];
    ctx.fillRect(enemy.x + 8 * s, enemy.y - 5 * s, 2 * s, 5 * s);
    ctx.fillRect(enemy.x + 30 * s, enemy.y - 5 * s, 2 * s, 5 * s);
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      setTimeout(() => {
        onGameEnd(score, gameState === 'won');
      }, 2000);
    }
  }, [gameState]);

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full max-w-3xl mx-auto px-2">
      {/* Game info */}
      <div className="flex justify-between w-full mb-2 sm:mb-4 px-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>
        <div className="text-xs sm:text-lg" style={{ color: '#00ff9f' }}>
          SCORE: {score}
        </div>
        <div className="text-xs sm:text-lg" style={{ color: '#ff006e' }}>
          {'❤️'.repeat(lives)}
        </div>
      </div>

      {/* Game canvas */}
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className="border-4 touch-none"
        style={{ 
          borderColor: '#a855f7',
          background: '#0a0a1a',
          imageRendering: 'pixelated',
          maxWidth: '100%'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleCanvasTap}
      />

      {/* Mobile Controls */}
      {isMobile && gameState === 'playing' && (
        <div className="w-full mt-4 px-2">
          <div className="flex justify-between items-center gap-2">
            {/* Left/Right buttons */}
            <div className="flex gap-2">
              <button
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-[#60a5fa] bg-[#1a1a2e] active:bg-[#60a5fa] active:bg-opacity-30 flex items-center justify-center touch-none select-none"
                onTouchStart={() => handleButtonTouchStart('ArrowLeft')}
                onTouchEnd={() => handleButtonTouchEnd('ArrowLeft')}
                onMouseDown={() => handleButtonTouchStart('ArrowLeft')}
                onMouseUp={() => handleButtonTouchEnd('ArrowLeft')}
                onMouseLeave={() => handleButtonTouchEnd('ArrowLeft')}
                data-testid="mobile-left-btn"
              >
                <span className="text-3xl sm:text-4xl" style={{ color: '#60a5fa' }}>◀</span>
              </button>
              <button
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-[#60a5fa] bg-[#1a1a2e] active:bg-[#60a5fa] active:bg-opacity-30 flex items-center justify-center touch-none select-none"
                onTouchStart={() => handleButtonTouchStart('ArrowRight')}
                onTouchEnd={() => handleButtonTouchEnd('ArrowRight')}
                onMouseDown={() => handleButtonTouchStart('ArrowRight')}
                onMouseUp={() => handleButtonTouchEnd('ArrowRight')}
                onMouseLeave={() => handleButtonTouchEnd('ArrowRight')}
                data-testid="mobile-right-btn"
              >
                <span className="text-3xl sm:text-4xl" style={{ color: '#60a5fa' }}>▶</span>
              </button>
            </div>

            {/* Shoot button */}
            <button
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#ff006e] bg-[#1a1a2e] active:bg-[#ff006e] active:bg-opacity-30 flex items-center justify-center touch-none select-none"
              onTouchStart={handleShoot}
              onClick={handleShoot}
              data-testid="mobile-shoot-btn"
            >
              <span className="text-xs sm:text-sm" style={{ fontFamily: 'Press Start 2P, cursive', color: '#ff006e' }}>FIRE</span>
            </button>
          </div>
          
          <p className="text-center mt-2 text-xs sm:text-sm" style={{ fontFamily: 'VT323, monospace', color: '#888' }}>
            SWIPE on screen to move • TAP screen or FIRE to shoot
          </p>
        </div>
      )}

      {/* Desktop Controls info */}
      {!isMobile && (
        <div className="mt-4 text-center" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
          <p style={{ color: '#60a5fa' }}>← → MOVE | SPACE SHOOT</p>
        </div>
      )}

      {/* Game Over / Win overlay */}
      {gameState !== 'playing' && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50 p-4">
          <div className="pixel-card p-4 sm:p-8 text-center max-w-sm w-full" style={{ borderColor: '#a855f7' }}>
            <h2 
              className="text-2xl sm:text-4xl mb-4"
              style={{ 
                fontFamily: 'Press Start 2P, cursive', 
                color: gameState === 'won' ? '#00ff9f' : '#ff006e' 
              }}
            >
              {gameState === 'won' ? 'VICTORY!' : 'GAME OVER'}
            </h2>
            <p className="text-xl sm:text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
              FINAL SCORE: {score}
            </p>
            <p className="text-lg sm:text-xl" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
              ENERGY EARNED: {Math.min(Math.floor(score / 10), 50)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpaceInvadersGame;
