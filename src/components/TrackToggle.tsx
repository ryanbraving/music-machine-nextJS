"use client";

import React from "react";
import { Play, Pause } from "lucide-react";

interface Props {
  label: string;
  active: boolean;
  onToggle: () => void;
}

export function TrackToggle({ label, active, onToggle }: Props) {
  // Split "Track 1 — Drums" into name and instrument
  const [name, instrument] = label.split(" — ");

  return (
    <div className={`track ${active ? "active" : ""}`} onClick={onToggle}>
      <div className="track-icon-wrapper">
        {active
          ? <Pause size={16} className="track-icon" />
          : <Play size={16} className="track-icon" />}
      </div>
      <div className="track-info">
        <div className="track-name">{name}</div>
        <div className="track-instrument">{instrument}</div>
      </div>
      <div className="waveform">
        <div className="waveform-bar" />
        <div className="waveform-bar" />
        <div className="waveform-bar" />
        <div className="waveform-bar" />
        <div className="waveform-bar" />
      </div>
      <span className={`track-status ${active ? "on" : "off"}`}>
        {active ? "LIVE" : "OFF"}
      </span>
    </div>
  );
}
