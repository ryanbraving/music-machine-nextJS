"use client";

import React from "react";
import { Power, Play, Pause, Layers } from "lucide-react";
import { useSocket } from "@/hooks/useSocket";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { ConnectionStatus } from "./ConnectionStatus";
import { TrackToggle } from "./TrackToggle";
import { SpeedSlider } from "./SpeedSlider";
import { TRACKS, TRACK_KEYS, StateUpdate } from "@/lib/types";

interface Props {
  roomId: string;
}

export function MusicMachine({ roomId }: Props) {
  const { state, userCount, connected, error, emit } = useSocket(roomId);
  useAudioEngine(state);

  if (!state) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading-spinner" />
          <span className="loading-text">Connecting to room...</span>
        </div>
      </div>
    );
  }

  const allOn = TRACK_KEYS.every((k) => state[k] === 1);

  const toggleAll = () => {
    const v: 0 | 1 = allOn ? 0 : 1;
    const fields: StateUpdate = {};
    TRACK_KEYS.forEach((k) => {
      (fields as Record<string, number>)[k] = v;
    });
    emit(fields);
  };

  return (
    <div className="container">
      <ConnectionStatus
        connected={connected}
        userCount={userCount}
        roomId={roomId}
        error={error}
      />

      <h1 className="page-title">Music Machine</h1>
      <p className="page-subtitle">Collaborative Session</p>

      {/* Master power button */}
      <div className="master-control">
        <button
          className={`power-btn ${state.start ? "active" : "inactive"}`}
          onClick={() => emit({ start: state.start ? 0 : 1 })}
        >
          <Power size={20} className="power-icon" />
          <span className="power-label">
            {state.start ? "Machine Running" : "Machine Off"}
          </span>
          <span className="power-status">
            {state.start ? "LIVE" : "OFF"}
          </span>
        </button>
      </div>

      {/* Play All */}
      <div className="play-all-bar">
        <button
          className={`play-all-btn ${allOn ? "all-active" : ""}`}
          onClick={toggleAll}
        >
          {allOn ? <Pause size={16} /> : <Play size={16} />}
          <Layers size={14} />
          {allOn ? "Pause All Tracks" : "Play All Tracks"}
        </button>
      </div>

      {/* Individual tracks */}
      <div className="tracks">
        {TRACKS.map(({ key, label }) => (
          <TrackToggle
            key={key}
            label={label}
            active={state[key] === 1}
            onToggle={() => emit({ [key]: state[key] ? 0 : 1 })}
          />
        ))}
      </div>

      {/* Speed slider */}
      <SpeedSlider value={state.slide} onChange={(v) => emit({ slide: v })} />
    </div>
  );
}
