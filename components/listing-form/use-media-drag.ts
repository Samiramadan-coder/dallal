"use client";

import { useState, type DragEvent } from "react";

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

// Native drag and drop for the photos step: files dropped anywhere on the
// grid are uploaded; a tile dragged onto another takes its place. The
// tiles' arrows still do the same from the keyboard
export function useMediaDrag({
  onFiles,
  onMove,
}: {
  onFiles: (files: File[]) => void;
  onMove: (from: number, to: number) => void;
}) {
  const [dropping, setDropping] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const grid = {
    onDragOver(event: DragEvent) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      setDropping(true);
    },
    onDragLeave(event: DragEvent) {
      // Only when leaving the grid, not when moving between its tiles
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false);
    },
    onDrop(event: DragEvent) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDropping(false);
      onFiles(Array.from(event.dataTransfer.files));
    },
  };

  const tile = (index: number) => ({
    draggable: true,
    onDragStart(event: DragEvent) {
      event.dataTransfer.effectAllowed = "move";
      // Firefox starts a drag only with data set
      event.dataTransfer.setData("text/plain", String(index));
      setDragged(index);
    },
    onDragOver(event: DragEvent) {
      if (dragged === null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setOver(index);
    },
    onDrop(event: DragEvent) {
      if (dragged === null) return;
      event.preventDefault();
      event.stopPropagation();
      if (dragged !== index) onMove(dragged, index);
      setDragged(null);
      setOver(null);
    },
    onDragEnd() {
      setDragged(null);
      setOver(null);
    },
  });

  return { dropping, dragged, over, grid, tile };
}
