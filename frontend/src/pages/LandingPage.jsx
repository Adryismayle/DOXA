import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const LandingPage = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      {/* Pixel grid background */}
      <div className="pixel-grid absolute inset-0 opacity-20"></div>
      
      {/* Scanlines effect */}
      <div className="scanlines absolute inset-0"></div>

      {/* Stars */}
      <div className="absolute inset-0">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random(),
              animation: `blink ${2 + Math.random() * 3}s infinite`
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Title */}
        <div className="text-center mb-12 pixel-fade-in">
          <h1 
            className="text-4xl md:text-6xl lg:text-7xl mb-6 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
            data-testid="game-title"
          >
            DOXA
          </h1>
          <h2 
            className="text-2xl md:text-4xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00bfff' }}
          >
            ADVENTURE
          </h2>
          <p className="text-xl md:text-2xl text-[#00ff9f]" style={{ fontFamily: 'VT323, monospace' }}>
            MINE • CONQUER • EARN
          </p>
        </div>

        {/* Pixel art spaceship or logo placeholder */}
        <div className="mb-12 pixel-card w-64 h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🚀</div>
            <p className="text-lg" style={{ fontFamily: 'VT323, monospace' }}>PIXEL SPACE MINER</p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl">
          <div className="pixel-card text-center" data-testid="feature-minigames">
            <div className="text-4xl mb-4">🎮</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>4 MINIGAMES</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Play retro games and earn energy</p>
          </div>
          
          <div className="pixel-card text-center" data-testid="feature-territories">
            <div className="text-4xl mb-4">🌍</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>CONQUER SPACE</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Claim territories and expand empire</p>
          </div>
          
          <div className="pixel-card text-center" data-testid="feature-earn">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-lg mb-2" style={{ fontFamily: 'Press Start 2P, cursive' }}>EARN REWARDS</h3>
            <p style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>Watch ads for coins and gems</p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleLogin}
          className="pixel-btn pixel-btn-primary text-xl px-12 py-6 bounce"
          data-testid="start-game-button"
        >
          START GAME
        </button>

        {/* Footer text */}
        <p className="mt-8 text-center text-[#00ff9f]" style={{ fontFamily: 'VT323, monospace', fontSize: '18px' }}>
          &gt; LOGIN WITH GOOGLE TO BEGIN YOUR ADVENTURE &lt;
        </p>
      </div>
    </div>
  );
};

export default LandingPage;
