import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const AdRewardButton = ({ rewardAmount, rewardType, onRewardEarned }) => {
  const [open, setOpen] = useState(false);
  const [adWatched, setAdWatched] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const handleClaim = async () => {
    if (!adWatched) return;
    
    setClaiming(true);
    try {
      await onRewardEarned(rewardAmount, rewardType);
      setOpen(false);
      setAdWatched(false);
    } catch (error) {
      console.error('Failed to claim reward:', error);
    } finally {
      setClaiming(false);
    }
  };

  const simulateAdWatch = () => {
    // Simulate ad watching for 3 seconds
    setTimeout(() => {
      setAdWatched(true);
    }, 3000);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="pixel-btn pixel-btn-primary w-full"
          onClick={simulateAdWatch}
          data-testid="watch-ad-button"
        >
          📺 WATCH AD FOR {rewardAmount} {rewardType.toUpperCase()}
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#1a1a2e] border-4 border-[#00ff9f] max-w-2xl">
        <DialogHeader>
          <DialogTitle 
            className="text-2xl text-center"
            style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}
          >
            ADVERTISEMENT
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-6 text-center">
          {!adWatched ? (
            <div>
              <div className="mb-6 p-12 bg-[#0a0a1a] border-4 border-[#00bfff] flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4 animate-pulse">📺</div>
                  <p className="text-xl" style={{ fontFamily: 'VT323, monospace' }}>
                    SIMULATED AD PLAYING...
                  </p>
                  <p className="text-lg mt-2" style={{ fontFamily: 'VT323, monospace', color: '#00ff9f' }}>
                    PLEASE WAIT 3 SECONDS
                  </p>
                </div>
              </div>
              <p className="text-sm" style={{ fontFamily: 'VT323, monospace', color: '#666' }}>
                In production, real ads would be displayed here
              </p>
            </div>
          ) : (
            <div>
              <div className="text-6xl mb-4">✅</div>
              <p className="text-2xl mb-6" style={{ fontFamily: 'Press Start 2P, cursive', color: '#00ff9f' }}>
                AD COMPLETE!
              </p>
              <button
                onClick={handleClaim}
                disabled={claiming}
                className="pixel-btn pixel-btn-gold"
                data-testid="claim-reward-button"
              >
                {claiming ? 'CLAIMING...' : `CLAIM ${rewardAmount} ${rewardType.toUpperCase()}`}
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdRewardButton;
