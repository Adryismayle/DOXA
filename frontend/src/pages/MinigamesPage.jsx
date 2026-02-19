import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MINIGAMES = [
  { id: 'space_shooter', name: 'SPACE SHOOTER', icon: '🚀', maxScore: 1000, description: 'BLAST ASTEROIDS' },
  { id: 'asteroid_dodger', name: 'ASTEROID DODGER', icon: '☄️', maxScore: 800, description: 'DODGE AND SURVIVE' },
  { id: 'planet_collector', name: 'PLANET COLLECTOR', icon: '🌍', maxScore: 600, description: 'COLLECT PLANETS' },
  { id: 'energy_runner', name: 'ENERGY RUNNER', icon: '⚡', maxScore: 900, description: 'RUN AND COLLECT' }
];

const MinigamesPage = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [selectedGame, setSelectedGame] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);

  const startGame = (game) => {
    setSelectedGame(game);
    setPlaying(true);
    setScore(0);
    
    // Simulate gameplay - score increases over time
    const gameInterval = setInterval(() => {
      setScore(prev => {
        const newScore = prev + Math.floor(Math.random() * 50) + 10;
        if (newScore >= game.maxScore) {
          clearInterval(gameInterval);
          endGame(game, game.maxScore);
          return game.maxScore;
        }
        return newScore;
      });
    }, 500);

    // Auto-end game after 10 seconds
    setTimeout(() => {
      clearInterval(gameInterval);
    }, 10000);
  };

  const endGame = async (game, finalScore) => {
    setPlaying(false);
    
    try {
      const response = await axios.post(`${API}/game/minigame/score`, {
        game_type: game.id,
        score: finalScore
      });
      
      toast.success(response.data.message);
      
      // Update user energy
      const userResponse = await axios.get(`${API}/auth/me`);
      setUser(userResponse.data);
      
      // Reset after 2 seconds
      setTimeout(() => {
        setSelectedGame(null);
        setScore(0);
      }, 2000);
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
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-12">
          <h1 
            className="text-3xl md:text-5xl mb-4 pixel-text-shadow"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
            data-testid="minigames-title"
          >
            ARCADE
          </h1>
          <p className="text-xl" style={{ fontFamily: 'VT323, monospace', color: '#00bfff' }}>
            PLAY GAMES • EARN ENERGY
          </p>
        </div>

        {!selectedGame ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {MINIGAMES.map((game) => (
              <div 
                key={game.id} 
                className="pixel-card cursor-pointer hover:scale-105 transition-transform"
                data-testid={`game-card-${game.id}`}
              >
                <div className="text-center">
                  <div className="text-7xl mb-4">{game.icon}</div>
                  <h3 
                    className="text-xl mb-2"
                    style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
                  >
                    {game.name}
                  </h3>
                  <p className="text-lg mb-4" style={{ fontFamily: 'VT323, monospace' }}>
                    {game.description}
                  </p>
                  <p className="text-md mb-6" style={{ fontFamily: 'VT323, monospace', color: '#ffd700' }}>
                    MAX SCORE: {game.maxScore}
                  </p>
                  <button
                    onClick={() => startGame(game)}
                    className="pixel-btn pixel-btn-primary"
                    data-testid={`play-${game.id}-button`}
                  >
                    PLAY NOW
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="pixel-card max-w-2xl mx-auto">
            <div className="text-center">
              <h2 
                className="text-2xl mb-6"
                style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
              >
                {selectedGame.name}
              </h2>
              
              {playing ? (
                <div>
                  <div className="text-8xl mb-6 animate-bounce">{selectedGame.icon}</div>
                  <div className="mb-6">
                    <p className="text-lg mb-2" style={{ fontFamily: 'VT323, monospace' }}>SCORE</p>
                    <p 
                      className="text-6xl"
                      style={{ fontFamily: 'Press Start 2P, cursive', color: '#ffd700' }}
                      data-testid="game-score"
                    >
                      {score}
                    </p>
                  </div>
                  <p className="text-xl blink" style={{ fontFamily: 'VT323, monospace', color: '#00ffff' }}>
                    PLAYING...
                  </p>
                  <button
                    onClick={() => endGame(selectedGame, score)}
                    className="pixel-btn pixel-btn-danger mt-6"
                    data-testid="end-game-button"
                  >
                    END GAME
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-8xl mb-6">✅</div>
                  <p className="text-2xl mb-4" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
                    GAME COMPLETE!
                  </p>
                  <p className="text-4xl mb-2" style={{ fontFamily: 'VT323, monospace' }}>
                    FINAL SCORE: {score}
                  </p>
                  <p className="text-2xl" style={{ fontFamily: 'VT323, monospace', color: '#00ffff' }}>
                    ENERGY EARNED: {Math.min(Math.floor(score / 10), 50)}
                  </p>
                </div>
              )}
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
