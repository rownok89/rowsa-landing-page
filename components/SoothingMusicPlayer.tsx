import React, { useEffect, useRef } from 'react';
import { MusicSettings } from '../types';

interface SoothingMusicPlayerProps {
  musicSettings?: MusicSettings;
}

const DEFAULT_SOOTHING_AUDIO = "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-relaxing-music-112328.mp3";

export const SoothingMusicPlayer: React.FC<SoothingMusicPlayerProps> = ({ musicSettings }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isEnabled = musicSettings?.enabled !== false; // Default true if undefined
  const audioUrl = musicSettings?.audioUrl || DEFAULT_SOOTHING_AUDIO;
  const targetVolume = musicSettings?.volume ?? 0.4;

  useEffect(() => {
    if (!isEnabled) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    // Create audio object
    const audio = new Audio(audioUrl);
    audio.loop = true;
    audio.volume = targetVolume;
    audioRef.current = audio;

    let isStarted = false;

    const attemptPlay = () => {
      if (!audioRef.current || isStarted) return;
      audioRef.current.play().then(() => {
        isStarted = true;
        cleanupListeners();
      }).catch((err) => {
        // Autoplay blocked by browser policy until user gesture
        console.log("Background music waiting for first user gesture...", err);
      });
    };

    // Try playing immediately on load
    attemptPlay();

    // Attach global listeners so any user action (scroll, tap, click, move) starts the music
    const handleUserGesture = () => {
      attemptPlay();
    };

    const cleanupListeners = () => {
      window.removeEventListener('click', handleUserGesture);
      window.removeEventListener('touchstart', handleUserGesture);
      window.removeEventListener('scroll', handleUserGesture);
      window.removeEventListener('keydown', handleUserGesture);
      window.removeEventListener('mousemove', handleUserGesture);
    };

    window.addEventListener('click', handleUserGesture, { passive: true });
    window.addEventListener('touchstart', handleUserGesture, { passive: true });
    window.addEventListener('scroll', handleUserGesture, { passive: true });
    window.addEventListener('keydown', handleUserGesture, { passive: true });
    window.addEventListener('mousemove', handleUserGesture, { passive: true });

    return () => {
      cleanupListeners();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [isEnabled, audioUrl, targetVolume]);

  // Completely invisible - no front-end play/pause or controls on the page
  return null;
};
