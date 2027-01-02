"use client";

import { useState } from "react";
import { Camera } from "lucide-react";

const FRAME =
  "flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 rounded-xl bg-slate-900 text-slate-400";

/** The cropped meter display, or a placeholder when there is none or it fails to load. */
export function MeterImage({
  readingId,
  hasImage,
}: {
  readingId: string;
  hasImage: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!hasImage || failed)
    return (
      <div className={FRAME}>
        <Camera className="size-7" />
        <p className="text-sm font-medium text-slate-300">
          Cropped meter image
        </p>
        <p className="text-xs">
          {hasImage
            ? "The image couldn't be loaded. Reload the page to try again."
            : "No image was stored for this reading."}
        </p>
      </div>
    );

  return (
    <div className={`${FRAME} overflow-hidden`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- private image behind the admin session */}
      <img
        src={`/api/admin/readings/${encodeURIComponent(readingId)}/image`}
        alt="Cropped meter display captured by the camera"
        className="size-full object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
