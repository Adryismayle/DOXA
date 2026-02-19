import { CharacterSprite } from "@/components/CharacterCreator";

const CockpitView = ({ character, userName }) => {
  return (
    <div 
      className="relative w-full h-64 pixel-card glow-pulse"
      style={{
        borderColor: '#a855f7',
        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
        overflow: 'hidden'
      }}
    >
      {/* Cockpit Background */}
      <div className="absolute inset-0">
        {/* Cockpit Frame */}
        <div className="absolute inset-0 border-8" style={{ borderColor: '#1a3a5a' }}>
          {/* Top Console */}
          <div className="absolute top-0 left-0 right-0 h-12" style={{ background: 'linear-gradient(180deg, #2a4a6a 0%, #1a3a5a 100%)' }}>
            <div className="flex justify-around items-center h-full px-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center gap-1">
                  <div className={`w-2 h-2 ${i % 2 === 0 ? 'bg-[#00ff9f]' : 'bg-[#ff006e]'} blink`}></div>
                  <div className="w-8 h-3 bg-[#0a2a4a] border border-[#3a5a7a]"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panels */}
          <div className="absolute left-0 top-12 bottom-0 w-20" style={{ background: 'linear-gradient(90deg, #2a4a6a 0%, transparent 100%)' }}>
            <div className="space-y-2 p-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 bg-[#0a2a4a] border-2 border-[#3a5a7a]">
                  <div className="h-1 bg-[#00ff9f] w-full mt-1"></div>
                  <div className="h-1 bg-[#60a5fa] w-3/4 mt-1"></div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute right-0 top-12 bottom-0 w-20" style={{ background: 'linear-gradient(270deg, #2a4a6a 0%, transparent 100%)' }}>
            <div className="space-y-2 p-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 bg-[#0a2a4a] border-2 border-[#3a5a7a]">
                  <div className="h-1 bg-[#fbbf24] w-full mt-1"></div>
                  <div className="h-1 bg-[#a855f7] w-2/3 mt-1"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Space View */}
          <div className="absolute left-20 right-20 top-12 bottom-0" style={{ background: 'radial-gradient(circle, #1a1a3e 0%, #0a0a1a 100%)' }}>
            {/* Stars */}
            {[...Array(30)].map((_, i) => (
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
            
            {/* Distant Planet */}
            <div 
              className="absolute w-24 h-24 rounded-full"
              style={{
                right: '10%',
                top: '20%',
                background: 'radial-gradient(circle at 30% 30%, #a855f7, #6b21a8)',
                boxShadow: '0 0 40px rgba(168, 85, 247, 0.6)'
              }}
            />
          </div>
        </div>
      </div>

      {/* Pilot Seat */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-32 h-24" style={{ background: '#2a2a4a', borderRadius: '20px 20px 0 0' }}>
        <div className="absolute -top-2 left-0 right-0 h-6" style={{ background: '#3a3a5a' }}></div>
      </div>

      {/* Character */}
      <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-10">
        <div className="relative">
          {/* Character Sprite */}
          <div className="transform scale-125">
            <CharacterSprite character={character} size={120} />
          </div>
        </div>
      </div>

      {/* Name Plate */}
      <div 
        className="absolute bottom-2 left-1/2 transform -translate-x-1/2 pixel-card px-4 py-2"
        style={{
          borderColor: '#a855f7',
          background: 'rgba(26, 26, 46, 0.9)'
        }}
      >
        <p className="text-sm" style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}>
          CMDR {userName}
        </p>
      </div>

      {/* HUD Elements */}
      <div className="absolute top-16 left-24 text-xs" style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>
        <p className="blink">◉ SYSTEMS ONLINE</p>
      </div>

      <div className="absolute top-16 right-24 text-xs text-right" style={{ fontFamily: 'VT323, monospace', color: '#60a5fa' }}>
        <p>COORDINATES: [CLASSIFIED]</p>
        <p>STATUS: ACTIVE</p>
      </div>
    </div>
  );
};

export default CockpitView;
