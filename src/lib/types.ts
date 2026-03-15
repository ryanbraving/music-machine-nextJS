export interface RoomState {
  _id?: string;
  roomId: string;
  start: 0 | 1;
  drums: 0 | 1;
  bassline: 0 | 1;
  arp: 0 | 1;
  cymbal1: 0 | 1;
  hihat2: 0 | 1;
  snaredrum1: 0 | 1;
  slide: number;
  createdAt: Date;
}

export type TrackKey = "drums" | "bassline" | "arp" | "cymbal1" | "hihat2" | "snaredrum1";

export type ToggleKey = TrackKey | "start";

export type StateUpdate = Partial<Pick<RoomState, ToggleKey | "slide">>;

export const TRACK_KEYS: TrackKey[] = ["drums", "bassline", "arp", "cymbal1", "hihat2", "snaredrum1"];

export const ALL_TOGGLE_KEYS: ToggleKey[] = ["start", ...TRACK_KEYS];

export interface TrackConfig {
  key: TrackKey;
  label: string;
  file: string;
  volume: number;
}

export const TRACKS: TrackConfig[] = [
  { key: "drums", label: "Track 1 — Drums", file: "drums1.wav", volume: 1 },
  { key: "bassline", label: "Track 2 — Bass", file: "bassline.wav", volume: 1 },
  { key: "arp", label: "Track 3 — Arp", file: "arp.wav", volume: 1 },
  { key: "cymbal1", label: "Track 4 — Cymbal", file: "cymbal1.wav", volume: 5 },
  { key: "hihat2", label: "Track 5 — Hi-hat", file: "hihat2.wav", volume: 3 },
  { key: "snaredrum1", label: "Track 6 — Snare", file: "snaredrum1.wav", volume: 1 },
];

export const DEFAULT_STATE: Omit<RoomState, "_id" | "roomId" | "createdAt"> = {
  start: 0,
  drums: 0,
  bassline: 0,
  arp: 0,
  cymbal1: 0,
  hihat2: 0,
  snaredrum1: 0,
  slide: 50,
};

// Socket.IO event types
export interface ServerToClientEvents {
  state: (state: RoomState) => void;
  error: (message: string) => void;
  roomUsers: (count: number) => void;
}

export interface ClientToServerEvents {
  joinRoom: (roomId: string) => void;
  update: (fields: StateUpdate) => void;
}
