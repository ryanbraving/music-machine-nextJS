import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import {
  RoomState,
  StateUpdate,
  ServerToClientEvents,
  ClientToServerEvents,
} from "@/lib/types";

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

interface UseSocketReturn {
  state: RoomState | null;
  userCount: number;
  connected: boolean;
  error: string | null;
  emit: (fields: StateUpdate) => void;
}

export function useSocket(roomId: string): UseSocketReturn {
  const [state, setState] = useState<RoomState | null>(null);
  const [userCount, setUserCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<TypedSocket | null>(null);

  useEffect(() => {
    const socket: TypedSocket = io({ transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setError(null);
      socket.emit("joinRoom", roomId);
    });

    socket.on("disconnect", () => setConnected(false));
    socket.on("state", (s) => setState(s));
    socket.on("roomUsers", (count) => setUserCount(count));
    socket.on("error", (msg) => setError(msg));

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  const emit = useCallback((fields: StateUpdate) => {
    socketRef.current?.emit("update", fields);
  }, []);

  return { state, userCount, connected, error, emit };
}
