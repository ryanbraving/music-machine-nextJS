"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { nanoid } from "nanoid";
import { Music, Plus, ArrowRight } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [joinId, setJoinId] = useState("");

  const createRoom = () => router.push(`/room/${nanoid(8)}`);

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const id = joinId.trim();
    if (id) router.push(`/room/${id}`);
  };

  return (
    <div className="container landing">
      <div className="landing-logo">
        <Music size={32} />
      </div>

      <h1 className="landing-title">Music Machine</h1>
      <p className="landing-subtitle">
        Create music together in real-time from anywhere in the world.
      </p>

      <button className="create-btn" onClick={createRoom}>
        <Plus size={18} />
        Create New Room
      </button>

      <div className="divider">or join existing</div>

      <form onSubmit={joinRoom} className="join-form">
        <input
          type="text"
          placeholder="Paste room ID"
          value={joinId}
          onChange={(e) => setJoinId(e.target.value)}
          className="join-input"
          maxLength={50}
        />
        <button type="submit" className="join-btn" disabled={!joinId.trim()}>
          <ArrowRight size={16} />
        </button>
      </form>

      <div className="how-it-works">
        <div className="how-it-works-title">How it works</div>
        <div className="steps">
          <div className="step">
            <span className="step-number">1</span>
            <span className="step-text">Create a room or join an existing one</span>
          </div>
          <div className="step">
            <span className="step-number">2</span>
            <span className="step-text">Share the room URL with friends</span>
          </div>
          <div className="step">
            <span className="step-number">3</span>
            <span className="step-text">Toggle tracks and adjust speed together in real-time</span>
          </div>
        </div>
      </div>
    </div>
  );
}
