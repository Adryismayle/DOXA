import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";

const ComingSoonPage = ({ user, title, icon, description }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-4 py-16 max-w-2xl">
        <div className="pixel-card text-center" style={{ borderColor: '#fbbf24' }}>
          <div className="text-8xl mb-6">{icon || '🚀'}</div>
          
          <h1 
            className="text-2xl sm:text-4xl mb-4"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#fbbf24' }}
          >
            COMING SOON
          </h1>
          
          <h2 
            className="text-xl sm:text-2xl mb-6"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
          >
            {title || 'NEW FEATURE'}
          </h2>
          
          <p 
            className="text-lg sm:text-xl mb-8"
            style={{ fontFamily: 'VT323, monospace', color: '#888' }}
          >
            {description || 'This feature is currently under development. Check back soon!'}
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <div className="w-3 h-3 bg-[#fbbf24] animate-pulse"></div>
              <span style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
                DEVELOPMENT IN PROGRESS
              </span>
              <div className="w-3 h-3 bg-[#fbbf24] animate-pulse"></div>
            </div>
            
            <button
              onClick={() => navigate('/dashboard')}
              className="pixel-btn"
              style={{ background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', color: '#fff' }}
            >
              ← BACK TO COMMAND
            </button>
            
            <button
              onClick={() => navigate('/minigames')}
              className="pixel-btn pixel-btn-primary ml-4"
            >
              🎮 PLAY GAMES
            </button>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="mt-12 text-center">
          <p 
            className="text-lg"
            style={{ fontFamily: 'VT323, monospace', color: '#666' }}
          >
            AVAILABLE NOW:
          </p>
          <div className="flex justify-center gap-8 mt-4">
            <div className="text-center">
              <div className="text-4xl mb-2">👾</div>
              <p style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>SPACE INVADERS</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">💥</div>
              <p style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>PLANET TAPPER</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">📺</div>
              <p style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>WATCH ADS</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;
