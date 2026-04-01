"use client";
import { useRef, useCallback } from "react";
import { Camera } from "lucide-react";
import Image from "next/image";

interface PhotoCaptureProps {
  checkItemId: string;
  photos: { id: string; fileUrl: string }[];
  onPhotoAdded: (checkItemId: string, file: File) => void;
}

export function PhotoCapture({ checkItemId, photos, onPhotoAdded }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCapture = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoAdded(checkItemId, file);
      if (inputRef.current) inputRef.current.value = "";
    }
  }, [checkItemId, onPhotoAdded]);

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleCapture} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-dashed border-gray-200 text-sm text-gray-500 font-medium active:bg-gray-50 transition-colors"
      >
        <Camera className="w-4 h-4" />
        {photos.length > 0 ? `Add photo (${photos.length} taken)` : "Take Photo"}
      </button>
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
              <Image src={photo.fileUrl} alt="Inspection photo" fill className="object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
