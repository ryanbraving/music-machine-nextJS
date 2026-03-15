"use client";

import React from "react";

interface Props {
  connected: boolean;
  userCount: number;
  roomId: string;
  error: string | null;
}

export function ConnectionStatus({ connected, userCount, roomId, error }: Props) {
  return (
    <div className="connection-bar">
      <span className={`status-dot ${connected ? "online" : "offline"}`} />
      <span className="connection-text">
        {connected
          ? `Room: ${roomId} · ${userCount} ${userCount === 1 ? "user" : "users"} connected`
          : "Reconnecting..."}
      </span>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}
