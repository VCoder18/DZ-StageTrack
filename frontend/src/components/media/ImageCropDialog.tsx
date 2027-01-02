import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Camera, Upload, ZoomIn, ZoomOut } from "lucide-react";

import type { Role } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import {
  clampCrop,
  cropDisplayGeometry,
  exportCroppedImage,
  imageErrorMessage,
  INITIAL_CROP,
  MAX_ZOOM,
  MIN_ZOOM,
  type DecodedImage,
  type ImageCropState,
} from "@/lib/image";
import { cn } from "@/lib/utils";

interface ImageCropDialogProps {
  source: DecodedImage | null;
  role: Role;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

const ZOOM_STEP = 0.25;

/** Accessible 1:1 crop dialog: drag to pan, slider / buttons / wheel to zoom. */
export function ImageCropDialog({ source, role, onCancel, onConfirm }: ImageCropDialogProps) {
  const [crop, setCrop] = useState<ImageCropState>(INITIAL_CROP);
  const [viewportPx, setViewportPx] = useState(432);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
    overflowX: number;
    overflowY: number;
  } | null>(null);

  useEffect(() => {
    if (!source) return;
    setCrop(INITIAL_CROP);
    setError(null);
    setExporting(false);
  }, [source]);

  useEffect(() => {
    const element = viewportRef.current;
    if (!source || !element) return;
    const update = () => setViewportPx(element.clientWidth || 432);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [source]);

  const onWheel = useCallback((event: WheelEvent) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.1 : -0.1;
    setCrop((current) => clampCrop({ ...current, zoom: current.zoom + delta }));
  }, []);

  useEffect(() => {
    const element = viewportRef.current;
    if (!source || !element) return;
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [source, onWheel]);

  if (!source) return null;

  const isStudent = role === "student";
  const geometry = cropDisplayGeometry(source.width, source.height, viewportPx, crop);
  const HeaderIcon = isStudent ? Camera : Upload;

  function changeZoom(value: number) {
    setCrop((current) => clampCrop({ ...current, zoom: value }));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (exporting) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: crop.panX,
      panY: crop.panY,
      overflowX: geometry.overflowX,
      overflowY: geometry.overflowY,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    setCrop((current) =>
      clampCrop({
        zoom: current.zoom,
        panX: drag.overflowX > 0 ? drag.panX + dx / drag.overflowX : 0,
        panY: drag.overflowY > 0 ? drag.panY + dy / drag.overflowY : 0,
      }),
    );
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  async function confirm() {
    if (!source || exporting) return;
    setExporting(true);
    setError(null);
    try {
      const file = await exportCroppedImage(source.image, crop, isStudent ? "avatar" : "logo");
      onConfirm(file);
    } catch {
      setError(imageErrorMessage("export"));
      setExporting(false);
    }
  }

  return (
    <Dialog
      open
      title={isStudent ? "Recadrer la photo de profil" : "Recadrer le logo"}
      onClose={onCancel}
      busy={exporting}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-royal-3 text-royal-11">
            <HeaderIcon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-snug text-foreground">
              {isStudent ? "Recadrer la photo de profil" : "Recadrer le logo"}
            </h2>
            <p className="mt-0.5 text-[13px] leading-[1.45] text-slate-11">
              Déplacez l'image et ajustez le zoom pour choisir la zone carrée.
            </p>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="relative mx-auto aspect-square w-full max-w-[432px] touch-none select-none overflow-hidden rounded-xl bg-slate-2"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <img
            src={source.url}
            alt="Aperçu du recadrage"
            draggable={false}
            className={cn(
              "pointer-events-none absolute max-w-none select-none",
              exporting && "opacity-80",
            )}
            style={{
              width: geometry.width,
              height: geometry.height,
              left: geometry.left,
              top: geometry.top,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-12/10"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => changeZoom(crop.zoom - ZOOM_STEP)}
            disabled={crop.zoom <= MIN_ZOOM || exporting}
            aria-label="Réduire le zoom"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-input bg-card text-slate-11 transition-colors hover:bg-slate-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            <ZoomOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
          </button>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={crop.zoom}
            onChange={(event) => changeZoom(Number(event.target.value))}
            disabled={exporting}
            aria-label="Zoom de recadrage"
            className="h-1 w-full cursor-pointer accent-royal-9"
          />
          <button
            type="button"
            onClick={() => changeZoom(crop.zoom + ZOOM_STEP)}
            disabled={crop.zoom >= MAX_ZOOM || exporting}
            aria-label="Augmenter le zoom"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-input bg-card text-slate-11 transition-colors hover:bg-slate-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            <ZoomIn aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <p className="text-center text-[13px] leading-[1.45] text-slate-11">
          L'image envoyée sera un carré de 512 × 512 px.
        </p>

        {error ? (
          <p role="alert" className="text-center text-[13px] leading-[1.4] text-destructive-text">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={exporting}>
            Annuler
          </Button>
          <Button type="button" onClick={confirm} loading={exporting}>
            {exporting ? (
              <>
                <Spinner size={16} />
                Préparation…
              </>
            ) : (
              "Utiliser cette image"
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
