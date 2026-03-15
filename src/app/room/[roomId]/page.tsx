"use client";

import { useParams } from "next/navigation";
import { MusicMachine } from "@/components/MusicMachine";

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  return <MusicMachine roomId={params.roomId} />;
}
