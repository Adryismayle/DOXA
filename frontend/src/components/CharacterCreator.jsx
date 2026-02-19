import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Character customization options
const CHARACTER_OPTIONS = {
  skin: ['#ffd4a3', '#e8b896', '#c68642', '#8d5524', '#4a2511'],
  hair: {
    colors: ['#2c1810', '#7c3f00', '#b8860b', '#daa520', '#ff6347', '#9370db', '#00ced1', '#32cd32'],
    styles: ['short', 'long', 'bald', 'mohawk', 'ponytail']
  },
  suit: {
    colors: ['#4169e1', '#ff6347', '#32cd32', '#ffd700', '#9370db', '#ff1493', '#00ced1'],
    styles: ['pilot', 'explorer', 'military', 'scientist']
  },
  accessories: ['visor', 'helmet', 'goggles', 'none']
};

const CharacterCreator = ({ open, onClose, currentCharacter, onSave }) => {
  const [character, setCharacter] = useState({
    skin: CHARACTER_OPTIONS.skin[0],
    hairColor: CHARACTER_OPTIONS.hair.colors[0],
    hairStyle: CHARACTER_OPTIONS.hair.styles[0],
    suitColor: CHARACTER_OPTIONS.suit.colors[0],
    suitStyle: CHARACTER_OPTIONS.suit.styles[0],
    accessory: CHARACTER_OPTIONS.accessories[3]
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentCharacter) {
      setCharacter(currentCharacter);
    }
  }, [currentCharacter]);

  const randomize = () => {
    setCharacter({
      skin: CHARACTER_OPTIONS.skin[Math.floor(Math.random() * CHARACTER_OPTIONS.skin.length)],
      hairColor: CHARACTER_OPTIONS.hair.colors[Math.floor(Math.random() * CHARACTER_OPTIONS.hair.colors.length)],
      hairStyle: CHARACTER_OPTIONS.hair.styles[Math.floor(Math.random() * CHARACTER_OPTIONS.hair.styles.length)],
      suitColor: CHARACTER_OPTIONS.suit.colors[Math.floor(Math.random() * CHARACTER_OPTIONS.suit.colors.length)],
      suitStyle: CHARACTER_OPTIONS.suit.styles[Math.floor(Math.random() * CHARACTER_OPTIONS.suit.styles.length)],
      accessory: CHARACTER_OPTIONS.accessories[Math.floor(Math.random() * CHARACTER_OPTIONS.accessories.length)]
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post(`${API}/game/character/update`, { character });
      toast.success('Commander appearance updated!');
      onSave(character);
      onClose();
    } catch (error) {
      toast.error('Failed to save character');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#1a1a2e] border-4 max-w-4xl" style={{ borderColor: '#a855f7' }}>
        <DialogHeader>
          <DialogTitle
            className="text-3xl text-center"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#a855f7' }}
          >
            COMMANDER CUSTOMIZATION
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
          {/* Character Preview */}
          <div className="flex flex-col items-center">
            <div 
              className="pixel-card p-8 glow-pulse" 
              style={{ 
                borderColor: '#a855f7',
                background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)'
              }}
            >
              <CharacterSprite character={character} size={200} />
            </div>
            <button
              onClick={randomize}
              className="pixel-btn mt-6"
              style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', color: '#000' }}
              data-testid="randomize-character-button"
            >
              🎲 RANDOMIZE
            </button>
          </div>

          {/* Customization Options */}
          <div className="space-y-4" style={{ fontFamily: 'VT323, monospace' }}>
            {/* Skin Tone */}
            <div>
              <label className="text-lg mb-2 block" style={{ color: '#60a5fa' }}>SKIN TONE</label>
              <div className="flex gap-2">
                {CHARACTER_OPTIONS.skin.map((color, idx) => (
                  <button
                    key={idx}
                    className={`w-12 h-12 border-4 ${
                      character.skin === color ? 'border-[#a855f7]' : 'border-[#333]'
                    }`}
                    style={{ background: color }}
                    onClick={() => setCharacter({ ...character, skin: color })}
                  />
                ))}
              </div>
            </div>

            {/* Hair Style */}
            <div>
              <label className="text-lg mb-2 block" style={{ color: '#60a5fa' }}>HAIR STYLE</label>
              <div className="grid grid-cols-3 gap-2">
                {CHARACTER_OPTIONS.hair.styles.map((style, idx) => (
                  <button
                    key={idx}
                    className={`pixel-btn text-sm ${
                      character.hairStyle === style ? 'border-[#a855f7]' : 'border-[#333]'
                    }`}
                    onClick={() => setCharacter({ ...character, hairStyle: style })}
                  >
                    {style.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Hair Color */}
            <div>
              <label className="text-lg mb-2 block" style={{ color: '#60a5fa' }}>HAIR COLOR</label>
              <div className="flex gap-2 flex-wrap">
                {CHARACTER_OPTIONS.hair.colors.map((color, idx) => (
                  <button
                    key={idx}
                    className={`w-10 h-10 border-4 ${
                      character.hairColor === color ? 'border-[#a855f7]' : 'border-[#333]'
                    }`}
                    style={{ background: color }}
                    onClick={() => setCharacter({ ...character, hairColor: color })}
                  />
                ))}
              </div>
            </div>

            {/* Suit Color */}
            <div>
              <label className="text-lg mb-2 block" style={{ color: '#60a5fa' }}>SUIT COLOR</label>
              <div className="flex gap-2 flex-wrap">
                {CHARACTER_OPTIONS.suit.colors.map((color, idx) => (
                  <button
                    key={idx}
                    className={`w-10 h-10 border-4 ${
                      character.suitColor === color ? 'border-[#a855f7]' : 'border-[#333]'
                    }`}
                    style={{ background: color }}
                    onClick={() => setCharacter({ ...character, suitColor: color })}
                  />
                ))}
              </div>
            </div>

            {/* Accessory */}
            <div>
              <label className="text-lg mb-2 block" style={{ color: '#60a5fa' }}>ACCESSORY</label>
              <div className="grid grid-cols-2 gap-2">
                {CHARACTER_OPTIONS.accessories.map((acc, idx) => (
                  <button
                    key={idx}
                    className={`pixel-btn text-sm ${
                      character.accessory === acc ? 'border-[#a855f7]' : 'border-[#333]'
                    }`}
                    onClick={() => setCharacter({ ...character, accessory: acc })}
                  >
                    {acc.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="px-6 pb-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="pixel-btn w-full"
            style={{ background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', color: '#fff' }}
            data-testid="save-character-button"
          >
            {saving ? 'SAVING...' : '✓ CONFIRM APPEARANCE'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Character Sprite Component with refined pixel art
export const CharacterSprite = ({ character, size = 100 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ imageRendering: 'pixelated' }}>
      {/* Head - better proportions */}
      <rect x="32" y="18" width="36" height="38" fill={character.skin} />
      
      {/* Neck */}
      <rect x="42" y="54" width="16" height="6" fill={character.skin} />
      
      {/* Hair - more detailed */}
      {character.hairStyle !== 'bald' && (
        <>
          {character.hairStyle === 'short' && (
            <>
              <rect x="30" y="16" width="40" height="18" fill={character.hairColor} />
              <rect x="28" y="20" width="4" height="12" fill={character.hairColor} />
              <rect x="68" y="20" width="4" height="12" fill={character.hairColor} />
            </>
          )}
          {character.hairStyle === 'long' && (
            <>
              <rect x="28" y="16" width="44" height="22" fill={character.hairColor} />
              <rect x="26" y="36" width="12" height="20" fill={character.hairColor} />
              <rect x="62" y="36" width="12" height="20" fill={character.hairColor} />
            </>
          )}
          {character.hairStyle === 'mohawk' && (
            <>
              <rect x="44" y="12" width="12" height="22" fill={character.hairColor} />
              <rect x="42" y="14" width="16" height="4" fill={character.hairColor} />
            </>
          )}
          {character.hairStyle === 'ponytail' && (
            <>
              <rect x="30" y="16" width="40" height="16" fill={character.hairColor} />
              <rect x="66" y="28" width="18" height="10" fill={character.hairColor} />
              <rect x="70" y="36" width="10" height="6" fill={character.hairColor} />
            </>
          )}
        </>
      )}
      
      {/* Ears */}
      <rect x="28" y="30" width="4" height="8" fill={character.skin} style={{ filter: 'brightness(0.9)' }} />
      <rect x="68" y="30" width="4" height="8" fill={character.skin} style={{ filter: 'brightness(0.9)' }} />
      
      {/* Eyes - more expressive */}
      <ellipse cx="42" cy="34" rx="4" ry="5" fill="#fff" />
      <ellipse cx="58" cy="34" rx="4" ry="5" fill="#fff" />
      <circle cx="43" cy="35" r="3" fill="#000" />
      <circle cx="59" cy="35" r="3" fill="#000" />
      <circle cx="44" cy="34" r="1.5" fill="#fff" />
      <circle cx="60" cy="34" r="1.5" fill="#fff" />
      
      {/* Eyebrows */}
      <rect x="38" y="28" width="8" height="2" fill={character.hairColor} style={{ opacity: 0.7 }} />
      <rect x="54" y="28" width="8" height="2" fill={character.hairColor} style={{ opacity: 0.7 }} />
      
      {/* Nose - more defined */}
      <rect x="47" y="40" width="6" height="6" fill={character.skin} style={{ filter: 'brightness(0.85)' }} />
      <rect x="47" y="44" width="2" height="2" fill={character.skin} style={{ filter: 'brightness(0.7)' }} />
      <rect x="51" y="44" width="2" height="2" fill={character.skin} style={{ filter: 'brightness(0.7)' }} />
      
      {/* Mouth - smiling */}
      <rect x="44" y="48" width="12" height="3" fill="#ff6b9d" />
      <rect x="43" y="49" width="2" height="2" fill="#000" />
      <rect x="55" y="49" width="2" height="2" fill="#000" />
      
      {/* Body - Space Suit with details */}
      <rect x="28" y="60" width="44" height="38" fill={character.suitColor} />
      
      {/* Suit chest panel */}
      <rect x="44" y="64" width="12" height="28" fill={character.suitColor} style={{ filter: 'brightness(1.3)' }} />
      
      {/* Suit straps */}
      <rect x="38" y="62" width="4" height="30" fill={character.suitColor} style={{ filter: 'brightness(0.8)' }} />
      <rect x="58" y="62" width="4" height="30" fill={character.suitColor} style={{ filter: 'brightness(0.8)' }} />
      
      {/* Belt */}
      <rect x="28" y="82" width="44" height="6" fill="#2c2c2c" />
      <rect x="47" y="82" width="6" height="6" fill="#ffd700" />
      
      {/* Arms - better positioned */}
      <rect x="18" y="62" width="10" height="30" fill={character.suitColor} />
      <rect x="72" y="62" width="10" height="30" fill={character.suitColor} />
      
      {/* Shoulder pads */}
      <rect x="22" y="60" width="8" height="8" fill={character.suitColor} style={{ filter: 'brightness(1.2)' }} />
      <rect x="70" y="60" width="8" height="8" fill={character.suitColor} style={{ filter: 'brightness(1.2)' }} />
      
      {/* Hands - gloved */}
      <rect x="16" y="90" width="12" height="10" fill="#2c2c2c" />
      <rect x="72" y="90" width="12" height="10" fill="#2c2c2c" />
      
      {/* Legs with boots */}
      <rect x="34" y="98" width="14" height="2" fill={character.suitColor} style={{ filter: 'brightness(0.9)' }} />
      <rect x="52" y="98" width="14" height="2" fill={character.suitColor} style={{ filter: 'brightness(0.9)' }} />
      
      {/* Accessory - refined */}
      {character.accessory === 'visor' && (
        <>
          <rect x="34" y="30" width="32" height="12" fill="rgba(0, 200, 255, 0.4)" rx="2" />
          <rect x="34" y="30" width="32" height="2" fill="rgba(0, 200, 255, 0.8)" />
        </>
      )}
      {character.accessory === 'helmet' && (
        <>
          <rect x="28" y="16" width="44" height="44" fill="rgba(150, 150, 200, 0.2)" stroke="#8888aa" strokeWidth="2" />
          <circle cx="50" cy="32" r="18" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        </>
      )}
      {character.accessory === 'goggles' && (
        <>
          <ellipse cx="42" cy="34" rx="8" ry="7" fill="rgba(255, 215, 0, 0.4)" stroke="#ffd700" strokeWidth="2" />
          <ellipse cx="58" cy="34" rx="8" ry="7" fill="rgba(255, 215, 0, 0.4)" stroke="#ffd700" strokeWidth="2" />
          <rect x="34" y="33" width="3" height="2" fill="#2c2c2c" />
          <rect x="63" y="33" width="3" height="2" fill="#2c2c2c" />
        </>
      )}
      
      {/* Suit details - rank insignia */}
      <rect x="36" y="68" width="3" height="3" fill="#ffd700" />
      <rect x="36" y="72" width="3" height="3" fill="#ffd700" />
      <rect x="61" y="68" width="3" height="3" fill="#ffd700" />
      <rect x="61" y="72" width="3" height="3" fill="#ffd700" />
    </svg>
  );
};

export default CharacterCreator;
