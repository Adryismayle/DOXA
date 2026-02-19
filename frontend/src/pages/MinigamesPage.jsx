import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import SpaceInvadersGame from "@/components/SpaceInvadersGame";
import PlanetDestructionGame from "@/components/PlanetDestructionGame";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MINIGAMES = [
  { id: 'space_invaders', name: 'SPACE INVADERS', icon: '👾', maxScore: 1000, description: 'DEFEND THE GALAXY', playable: true },
  { id: 'planet_destruction', name: 'PLANET DESTRUCTION', icon: '💥', maxScore: 1500, description: 'TAP TO DESTROY', playable: true },
  { id: 'asteroid_dodger', name: 'ASTEROID DODGER', icon: '☄️', maxScore: 800, description: 'DODGE AND SURVIVE', playable: false },
  { id: 'energy_runner', name: 'ENERGY RUNNER', icon: '⚡', maxScore: 900, description: 'RUN AND COLLECT', playable: false }
];

const MinigamesPage = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [selectedGame, setSelectedGame] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);

  const startGame = (game) => {
    if (!game.playable) {
      toast.info('This game is coming soon!');
      return;
    }
    setSelectedGame(game);
    setPlaying(true);
    setScore(0);
  };

  const endGame = async (finalScore, won) => {
    setPlaying(false);
    setScore(finalScore);
    
    try {
      const response = await axios.post(`${API}/game/minigame/score`, {
        game_type: selectedGame.id,
        score: finalScore
      });
      
      toast.success(response.data.message);
      
      // Update user energy
      const userResponse = await axios.get(`${API}/auth/me`);
      setUser(userResponse.data);
      
      // Reset after 3 seconds
      setTimeout(() => {
        setSelectedGame(null);
        setScore(0);
      }, 3000);
    } catch (error) {
      console.error('Failed to submit score:', error);
      toast.error('Failed to save score');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      <div className="scanlines absolute inset-0"></div>
      
      <Navigation user={user} />
      
      <div className="relative z-10 container mx-auto px-2 sm:px-4 py-4 sm:py-8 max-w-6xl">
        <div className="text-center mb-8 sm:mb-12">
          <h1 
            className="text-2xl sm:text-3xl md:text-5xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
            data-testid="minigames-title"
          >
            ARCADE
          </h1>
          <p className="text-base sm:text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            PLAY GAMES • EARN ENERGY
          </p>
        </div>

        {!selectedGame ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
            {MINIGAMES.map((game) => (
              <div 
                key={game.id} 
                className="pixel-card cursor-pointer hover:scale-105 transition-transform"
                style={{ borderColor: game.playable ? '#a855f7' : '#666' }}
                data-testid={`game-card-${game.id}`}
              >
                <div className="text-center">
                  <div className="text-5xl sm:text-7xl mb-4">{game.icon}</div>
                  <h3 
                    className="text-sm sm:text-xl mb-2"
                    style={{ fontFamily: 'Press Start 2P, cursive', color: game.playable ? '#a855f7' : '#666' }}
                  >
                    {game.name}
                  </h3>
                  <p className="text-base sm:text-lg mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                    {game.description}
                  </p>
                  <p className="text-sm sm:text-md mb-4 sm:mb-6" style={{ fontFamily: 'VT323, monospace', color: '#fbbf24' }}>
                    MAX SCORE: {game.maxScore}
                  </p>
                  <button
                    onClick={() => startGame(game)}
                    className="pixel-btn text-sm sm:text-base"
                    style={{ 
                      background: game.playable 
                        ? 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)' 
                        : '#444',
                      color: '#fff'
                    }}
                    data-testid={`play-${game.id}-button`}
                  >
                    {game.playable ? 'PLAY NOW' : 'COMING SOON'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {/* Back button */}
            {!playing && (
              <button
                onClick={() => setSelectedGame(null)}
                className="pixel-btn mb-4 text-sm"
                style={{ background: '#444' }}
                data-testid="back-to-games"
              >
                ← BACK TO GAMES
              </button>
            )}
            
            <div className="pixel-card" style={{ borderColor: '#a855f7' }}>
              <div className="text-center">
                <h2 
                  className="text-lg sm:text-2xl mb-4 sm:mb-6"
                  style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
                >
                  {selectedGame.name}
                </h2>
                
                {selectedGame.id === 'space_invaders' && playing && (
                  <SpaceInvadersGame onGameEnd={endGame} />
                )}
                
                {selectedGame.id === 'planet_destruction' && playing && (
                  <PlanetDestructionGame onGameEnd={endGame} />
                )}
                
                {!playing && score > 0 && (
                  <div>
                    <div className="text-6xl sm:text-8xl mb-6">✅</div>
                    <p className="text-lg sm:text-2xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
                      MISSION COMPLETE!
                    </p>
                    <p className="text-2xl sm:text-4xl mb-2" style={{ fontFamily: 'VT323, monospace' }}>
                      FINAL SCORE: {score}
                    </p>
                    <p className="text-xl sm:text-2xl" style={{ fontFamily: 'VT323, monospace', color: '#00ffff' }}>
                      ENERGY EARNED: {Math.min(Math.floor(score / 10), 50)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!selectedGame && (
          <div className="mt-12 text-center pixel-card">
            <p className="text-xl" style={{ fontFamily: 'VT323, monospace' }}>
              ⚡ EARN UP TO 50 ENERGY PER GAME ⚡
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MinigamesPage;
