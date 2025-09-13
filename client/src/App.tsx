import { Suspense, useEffect, useState } from "react";
import { useAudio } from "./lib/stores/useAudio";
import "@fontsource/inter";
import SnakeGame from "./components/game/SnakeGame";

// Main App component
function App() {
  const [showGame, setShowGame] = useState(false);
  const { setHitSound, setSuccessSound } = useAudio();

  // Initialize audio assets
  useEffect(() => {
    // Load hit sound
    const hitAudio = new Audio('/sounds/hit.mp3');
    hitAudio.preload = 'auto';
    setHitSound(hitAudio);

    // Load success sound  
    const successAudio = new Audio('/sounds/success.mp3');
    successAudio.preload = 'auto';
    setSuccessSound(successAudio);

    setShowGame(true);
  }, [setHitSound, setSuccessSound]);

  if (!showGame) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading Snake Game...</div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Suspense fallback={
        <div className="w-full h-screen bg-black flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }>
        <SnakeGame />
      </Suspense>
    </div>
  );
}

export default App;
