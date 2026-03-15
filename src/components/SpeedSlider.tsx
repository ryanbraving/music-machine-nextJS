"use client";

import React from "react";

interface Props {
  value: number;
  onChange: (value: number) => void;
}

export function SpeedSlider({ value, onChange }: Props) {
  const pct = `${value}%`;

  return (
    <div className="slider-container">
      <div className="slider-header">
        <span className="slider-title">Playback Speed</span>
        <span className="slider-value">{value}%</span>
      </div>
      <div className="slider-track">
        <div className="slider-fill" style={{ width: pct }} />
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
      <div className="slider-labels">
        <span>0×</span>
        <span>1×</span>
        <span>2×</span>
      </div>
    </div>
  );
}
