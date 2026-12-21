import { Camera } from "lucide-react";

/** The cropped meter display. A placeholder until the backend serves image links. */
export function MeterImage({ hasImage }: { hasImage: boolean }) {
  return (
    <div className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 rounded-xl bg-slate-900 text-slate-400">
      <Camera className="size-7" />
      <p className="text-sm font-medium text-slate-300">Cropped meter image</p>
      <p className="text-xs">
        {hasImage
          ? "Stored, but image links aren't available yet."
          : "No image was stored for this reading."}
      </p>
    </div>
  );
}
