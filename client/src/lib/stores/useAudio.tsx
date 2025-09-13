import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
  
  // Enhanced audio functions
  playFruitEat: (pitch?: number) => void;
  playBombExplosion: () => void;
  playPowerUpCollect: () => void;
  playGameOver: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  isMuted: true, // Start muted by default
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  
  toggleMute: () => {
    const { isMuted } = get();
    const newMutedState = !isMuted;
    
    // Just update the muted state
    set({ isMuted: newMutedState });
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
      }
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },
  
  // Enhanced audio functions with variations
  playFruitEat: (pitch: number = 1.0) => {
    const { successSound, isMuted } = get();
    if (successSound && !isMuted) {
      const soundClone = successSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.4;
      soundClone.playbackRate = Math.max(0.5, Math.min(2.0, pitch)); // Pitch variation
      soundClone.currentTime = 0;
      soundClone.play().catch(error => {
        console.log("Fruit eat sound play prevented:", error);
      });
    }
  },
  
  playBombExplosion: () => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      // Create multiple overlapping explosion sounds for richness
      const soundClone1 = hitSound.cloneNode() as HTMLAudioElement;
      const soundClone2 = hitSound.cloneNode() as HTMLAudioElement;
      
      // First explosion - lower pitch, higher volume
      soundClone1.volume = 0.6;
      soundClone1.playbackRate = 0.7;
      soundClone1.currentTime = 0;
      soundClone1.play().catch(error => {
        console.log("Bomb explosion sound 1 play prevented:", error);
      });
      
      // Second explosion - slight delay and different pitch
      setTimeout(() => {
        soundClone2.volume = 0.4;
        soundClone2.playbackRate = 0.9;
        soundClone2.currentTime = 0;
        soundClone2.play().catch(error => {
          console.log("Bomb explosion sound 2 play prevented:", error);
        });
      }, 50);
    }
  },
  
  playPowerUpCollect: () => {
    const { successSound, isMuted } = get();
    if (successSound && !isMuted) {
      // Create magical chime effect with multiple pitched sounds
      const pitches = [1.0, 1.2, 1.5];
      
      pitches.forEach((pitch, index) => {
        setTimeout(() => {
          const soundClone = successSound.cloneNode() as HTMLAudioElement;
          soundClone.volume = 0.3 - (index * 0.05); // Decreasing volume
          soundClone.playbackRate = pitch;
          soundClone.currentTime = 0;
          soundClone.play().catch(error => {
            console.log("Power-up collect sound play prevented:", error);
          });
        }, index * 80); // Staggered timing
      });
    }
  },
  
  playGameOver: () => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      // Deep, dramatic game over sound
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.7;
      soundClone.playbackRate = 0.5; // Very low pitch for drama
      soundClone.currentTime = 0;
      soundClone.play().catch(error => {
        console.log("Game over sound play prevented:", error);
      });
    }
  }
}));
