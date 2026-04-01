"use client";

import { useRef, useCallback } from "react";

export function useCamera() {
  const inputRef = useRef<HTMLInputElement>(null);

  const openCamera = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleCapture = useCallback(
    (onCapture: (file: File) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onCapture(file);
        // Reset so the same file can be selected again
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    []
  );

  return { inputRef, openCamera, handleCapture };
}
