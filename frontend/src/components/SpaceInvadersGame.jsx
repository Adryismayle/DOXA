import { useState, useEffect, useRef } from "react";

const SpaceInvadersGame = ({ onGameEnd }) => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('playing'); // playing, won, lost
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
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
    enemyMoveDelay: 30
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    initGame();
    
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
  }, []);

  const initGame = () => {
    // Create enemy grid (5 rows x 10 columns)
    const enemies = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 10; col++) {
        enemies.push({
          x: 60 + col * 60,
          y: 60 + row * 50,
          width: 40,
          height: 30,
          alive: true,
          type: row < 2 ? 'elite' : row < 4 ? 'soldier' : 'scout'
        });
      }
    }
    gameRef.current.enemies = enemies;
  };

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const game = gameRef.current;

    // Update
    update();
    
    // Draw
    draw(ctx);

    // Continue loop
    game.animationId = requestAnimationFrame(gameLoop);
  };

  const update = () => {
    const game = gameRef.current;
    
    if (gameState !== 'playing') return;

    // Player movement
    if (game.keys['ArrowLeft'] && game.player.x > 0) {
      game.player.x -= game.player.speed;
    }
    if (game.keys['ArrowRight'] && game.player.x < 700 - game.player.width) {
      game.player.x += game.player.speed;
    }

    // Player shooting
    const now = Date.now();
    if (game.keys[' '] && now - game.lastShot > game.shootCooldown) {
      game.bullets.push({
        x: game.player.x + game.player.width / 2 - 2,
        y: game.player.y,
        width: 4,
        height: 15,
        speed: 8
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
      return bullet.y < 600;
    });

    // Enemy movement
    game.enemyMoveCounter++;
    if (game.enemyMoveCounter >= game.enemyMoveDelay) {
      game.enemyMoveCounter = 0;
      
      let shouldDrop = false;
      const aliveEnemies = game.enemies.filter(e => e.alive);
      
      aliveEnemies.forEach(enemy => {
        enemy.x += game.enemyDirection * game.enemySpeed;
        
        // Check if any enemy hit the edge
        if (enemy.x <= 0 || enemy.x >= 700 - enemy.width) {
          shouldDrop = true;
        }
      });

      if (shouldDrop) {
        game.enemyDirection *= -1;
        aliveEnemies.forEach(enemy => {
          enemy.y += game.enemyDropDistance;
          
          // Check if enemies reached player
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
          x: randomEnemy.x + randomEnemy.width / 2 - 2,
          y: randomEnemy.y + randomEnemy.height,
          width: 4,
          height: 12,
          speed: 4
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
          
          // Score based on enemy type
          const points = enemy.type === 'elite' ? 30 : enemy.type === 'soldier' ? 20 : 10;
          setScore(prev => prev + points);
        }
      });
    });

    // Collision detection - enemy bullets vs player
    game.enemyBullets.forEach((bullet, bIndex) => {
      if (checkCollision(bullet, game.player)) {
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

    // Clear canvas
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, 700, 600);

    // Draw stars
    for (let i = 0; i < 50; i++) {
      const x = (i * 137) % 700;
      const y = (i * 193) % 600;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(x, y, 1, 1);
    }

    // Draw player
    drawPlayer(ctx, game.player);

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
        drawEnemy(ctx, enemy);
      }
    });
  };

  const drawPlayer = (ctx, player) => {
    ctx.fillStyle = '#60a5fa';
    
    // Ship body
    ctx.fillRect(player.x + 15, player.y, 10, 20);
    
    // Wings
    ctx.fillRect(player.x, player.y + 15, 40, 8);
    
    // Cockpit
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(player.x + 17, player.y + 5, 6, 8);
    
    // Engine glow
    ctx.fillStyle = '#00ff9f';
    ctx.fillRect(player.x + 17, player.y + 23, 6, 4);
  };

  const drawEnemy = (ctx, enemy) => {
    const colors = {
      elite: '#ff006e',
      soldier: '#fbbf24',
      scout: '#a855f7'
    };
    
    ctx.fillStyle = colors[enemy.type];
    
    // Enemy body - alien shape
    ctx.fillRect(enemy.x + 10, enemy.y, 20, 15);
    ctx.fillRect(enemy.x + 5, enemy.y + 8, 30, 12);
    ctx.fillRect(enemy.x, enemy.y + 12, 40, 8);
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(enemy.x + 12, enemy.y + 10, 4, 4);
    ctx.fillRect(enemy.x + 24, enemy.y + 10, 4, 4);
    
    // Antennas
    ctx.fillStyle = colors[enemy.type];
    ctx.fillRect(enemy.x + 8, enemy.y - 5, 2, 5);
    ctx.fillRect(enemy.x + 30, enemy.y - 5, 2, 5);
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      // Call parent callback with final score
      setTimeout(() => {
        onGameEnd(score, gameState === 'won');
      }, 2000);
    }
  }, [gameState]);

  return (
    <div className="flex flex-col items-center">
      {/* Game info */}
      <div className="flex justify-between w-full mb-4 px-4" style={{ fontFamily: 'Press Start 2P, cursive' }}>
        <div className="text-lg" style={{ color: '#00ff9f' }}>
          SCORE: {score}
        </div>
        <div className="text-lg" style={{ color: '#ff006e' }}>
          LIVES: {'❤️'.repeat(lives)}
        </div>
      </div>

      {/* Game canvas */}
      <canvas
        ref={canvasRef}
        width={700}
        height={600}
        className="border-4"
        style={{ 
          borderColor: '#a855f7',
          background: '#0a0a1a',
          imageRendering: 'pixelated'
        }}
      />

      {/* Controls info */}
      <div className="mt-4 text-center" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
        <p style={{ color: '#60a5fa' }}>← → MOVE | SPACE SHOOT</p>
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
              {gameState === 'won' ? 'VICTORY!' : 'GAME OVER'}
            </h2>
            <p className="text-2xl mb-4" style={{ fontFamily: 'VT323, monospace' }}>
              FINAL SCORE: {score}
            </p>
            <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
              ENERGY EARNED: {Math.min(Math.floor(score / 10), 50)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpaceInvadersGame;
