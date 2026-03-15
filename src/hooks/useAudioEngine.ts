import { useEffect, useRef } from "react";
import { RoomState, TRACKS } from "@/lib/types";

interface MaximPlayer {
  play: () => void;
  stop: () => void;
  volume: (v: number) => void;
  speed: (s: number) => void;
  loop: boolean;
}

interface MaximInstance {
  loadFile: (filename: string) => MaximPlayer;
}

declare global {
  interface Window {
    Maxim: new () => MaximInstance;
  }
}

type Players = Record<string, MaximPlayer>;

// Module-level singletons — survive React remounts
const players: Players = {};
let scriptLoaded = false;
let scriptLoading = false;

function ensureScript(): Promise<void> {
  if (scriptLoaded && typeof window.Maxim !== "undefined") {
    return Promise.resolve();
  }
  if (scriptLoading) {
    return new Promise((resolve) => {
      const check = setInterval(() => {
        if (scriptLoaded) { clearInterval(check); resolve(); }
      }, 50);
    });
  }
  scriptLoading = true;
  return new Promise((resolve) => {
    // Remove any stale script
    document.querySelector('script[src="/maxim.js"]')?.remove();
    const script = document.createElement("script");
    script.src = "/maxim.js";
    script.onload = () => {
      scriptLoaded = true;
      scriptLoading = false;
      resolve();
    };
    document.head.appendChild(script);
  });
}

function ensurePlayers(): void {
  if (Object.keys(players).length > 0) return;
  if (typeof window.Maxim === "undefined") return;

  TRACKS.forEach(({ key, file }) => {
    const m = new window.Maxim();
    players[key] = m.loadFile(`/${file}`);
  });
}

export function useAudioEngine(state: RoomState | null): void {
  const machineOnRef = useRef(false);

  // Load script + init players once
  useEffect(() => {
    ensureScript().then(() => ensurePlayers());
  }, []);

  // Drive audio from state
  useEffect(() => {
    if (!state) return;
    if (Object.keys(players).length === 0) {
      // Players might not be ready yet on first render — retry
      ensureScript().then(() => {
        ensurePlayers();
        // Re-trigger by doing nothing — next state change will pick it up
      });
      return;
    }

    // Machine start/stop
    if (state.start === 1 && !machineOnRef.current) {
      TRACKS.forEach(({ key }) => {
        players[key].play();
        players[key].volume(0);
      });
      machineOnRef.current = true;
    } else if (state.start === 0 && machineOnRef.current) {
      TRACKS.forEach(({ key }) => players[key].stop());
      machineOnRef.current = false;
    }

    // Track volumes + speed
    if (machineOnRef.current) {
      TRACKS.forEach(({ key, volume }) => {
        players[key].volume(state[key] === 1 ? volume : 0);
      });
      TRACKS.forEach(({ key }) => {
        players[key].speed((state.slide || 50) / 50);
      });
    }
  }, [state]);
}
