"use client";

import dynamic from "next/dynamic";

export const DownloadLiveScene3D = dynamic(
  () => import("./download-live-scene-3d").then((m) => m.DownloadLiveScene3D),
  { ssr: false }
);
