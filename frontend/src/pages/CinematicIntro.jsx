import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CinematicIntro = ({ onComplete }) => {
  const [currentScene, setCurrentScene] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);

  const scenes = [
    "Long ago, beyond the mapped universe, a mysterious galaxy vanished without a trace.",
    "It was called DOXA — a place said to hold infinite energy, lost civilizations, and technology capable of reshaping reality itself.",
    "Countless explorers searched for it. None returned.",
    "Now, fragments of ancient star maps have resurfaced… and they point to a single path.",
    "You are not a hero.\nYou are not chosen.\nYou are simply the last one desperate enough to try.",
    "With a damaged ship, limited resources, and an AI companion, you begin a journey across hostile star systems…",
    "Not to conquer the galaxy —\nbut to find the one that was lost.",
    "DOXA awaits."
  ];

  useEffect(() => {
    if (currentScene < scenes.length) {
      setFadeIn(true);
      const timer = setTimeout(() => {
        setFadeIn(false);
        setTimeout(() => {
          setCurrentScene(prev => prev + 1);
        }, 500);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [currentScene]);

  const skipIntro = () => {
    // Skip to the final scene with the logo
    setCurrentScene(scenes.length);
  };

  if (currentScene >= scenes.length) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden flex items-center justify-center">
        <div className="pixel-grid absolute inset-0 opacity-20"></div>
        
        {/* Animated stars */}
        <div className="absolute inset-0">
          {[...Array(100)].map((_, i) => (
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

        <div className="relative z-10 text-center pixel-fade-in">
          <img 
            src="/doxa-logo.png" 
            alt="DOXA"
            className="w-64 sm:w-80 md:w-96 lg:w-[420px] mx-auto mb-8 glow-pulse"
            style={{ 
              filter: 'drop-shadow(0 0 40px rgba(96, 165, 250, 0.8))',
              imageRendering: 'auto'
            }}
            data-testid="doxa-logo"
          />
          
          <p className="text-2xl md:text-3xl mb-16" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>
            THE LOST GALAXY
          </p>
          
          <button
            onClick={onComplete}
            className="pixel-btn pixel-btn-primary text-2xl px-16 py-8 bounce"
            style={{
              background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)',
              boxShadow: '0 0 30px rgba(168, 85, 247, 0.6), 4px 4px 0 0 #000'
            }}
            data-testid="start-journey-button"
          >
            START JOURNEY
          </button>
          
          <p className="mt-8 text-lg" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>
            PRESS ENTER OR CLICK TO BEGIN
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] relative overflow-hidden flex items-center justify-center">
      <div className="pixel-grid absolute inset-0 opacity-10"></div>
      
      {/* Animated stars */}
      <div className="absolute inset-0">
        {[...Array(100)].map((_, i) => (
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

      {/* Skip button */}
      <button
        onClick={skipIntro}
        className="absolute top-8 right-8 z-20 pixel-btn text-sm"
        style={{ opacity: 0.7 }}
        data-testid="skip-intro-button"
      >
        SKIP &gt;&gt;
      </button>

      {/* Story text */}
      <div className="relative z-10 max-w-4xl px-8">
        <p 
          className={`text-2xl md:text-3xl text-center leading-relaxed transition-opacity duration-500 ${
            fadeIn ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            fontFamily: 'VT323, monospace', 
            color: '#60a5fa',
            textShadow: '0 0 10px rgba(96, 165, 250, 0.5)',
            whiteSpace: 'pre-line'
          }}
        >
          {scenes[currentScene]}
        </p>
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex gap-3">
        {scenes.map((_, idx) => (
          <div
            key={idx}
            className={`w-3 h-3 border-2 ${
              idx === currentScene ? 'bg-[#60a5fa] border-[#60a5fa]' : 'border-[#60a5fa]'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default CinematicIntro;
