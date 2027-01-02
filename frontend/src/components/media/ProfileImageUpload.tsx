import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Building2, CircleAlert } from "lucide-react";

import { ApiError, isNetworkError } from "@/api";
import type { Role } from "@/api/types";
import { Avatar } from "@/components/media/Avatar";
import { ImageCropDialog } from "@/components/media/ImageCropDialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  CROP_FILE_INPUT_ACCEPT,
  imageErrorMessage,
  validateImageFile,
  type DecodedImage,
} from "@/lib/image";
import { cn } from "@/lib/utils";

export interface MediaNotice {
  title: string;
  text: string;
}

interface ProfileImageUploadProps {
  role: Role;
  name: string;
  imageUrl?: string | null;
  disabled?: boolean;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => Promise<void>;
  onNotice?: (notice: MediaNotice | null) => void;
}

function uploadFailureMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Session expirée, reconnectez-vous.";
    if (error.status === 413 || error.status === 415 || error.status === 422) {
      return imageErrorMessage("type");
    }
    if (isNetworkError(error) || error.status >= 500) return imageErrorMessage("upload");
  }
  return imageErrorMessage("upload");
}

/**
 * Profile image block shared by the student profile (avatar) and the company
 * profile (logo). Handles the file picker, validation, 1:1 crop dialog, upload
 * overlay, inline errors and removal.
 */
export function ProfileImageUpload({
  role,
  name,
  imageUrl,
  disabled = false,
  onUpload,
  onRemove,
  onNotice,
}: ProfileImageUploadProps) {
  const isStudent = role === "student";
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<DecodedImage | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = uploading || removing || disabled;

  useEffect(() => {
    return () => {
      if (pending) URL.revokeObjectURL(pending.url);
    };
  }, [pending]);

  function openPicker() {
    if (busy) return;
    inputRef.current?.click();
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    onNotice?.(null);
    const result = await validateImageFile(file);
    if (!result.ok) {
      setError(imageErrorMessage(result.code));
      return;
    }
    setPending(result.decoded);
  }

  function cancelCrop() {
    if (pending) URL.revokeObjectURL(pending.url);
    setPending(null);
  }

  function confirmCrop(file: File) {
    if (pending) URL.revokeObjectURL(pending.url);
    setPending(null);
    void upload(file);
  }

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      await onUpload(file);
      onNotice?.({
        title: isStudent ? "Photo mise à jour" : "Logo mis à jour",
        text: isStudent
          ? "La photo apparaît sur votre profil et vos candidatures."
          : "Le logo apparaît sur vos offres et votre fiche entreprise.",
      });
    } catch (failure) {
      setError(uploadFailureMessage(failure));
    } finally {
      setUploading(false);
    }
  }

  async function remove() {
    if (busy) return;
    setRemoving(true);
    setError(null);
    onNotice?.(null);
    try {
      await onRemove();
    } catch (failure) {
      setError(uploadFailureMessage(failure));
    } finally {
      setRemoving(false);
    }
  }

  const hasImage = Boolean(imageUrl);
  const showCompanyPlaceholder = !isStudent && !hasImage;
  const helper = isStudent
    ? "Une photo carrée est recadrée automatiquement."
    : "PNG, JPG ou WebP, 5 Mo maximum. Recadré en carré.";

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm font-medium leading-5 text-foreground">
        {isStudent ? "Photo de profil" : "Logo de l'entreprise"}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          {showCompanyPlaceholder ? (
            <div className="flex h-24 w-24 flex-col items-center justify-center gap-1.5 rounded-[16px] border border-slate-6 bg-slate-2 text-slate-10">
              <Building2 aria-hidden="true" className="h-6 w-6" strokeWidth={1.8} />
              <span className="text-[11px] leading-none">Aucun logo</span>
            </div>
          ) : (
            <Avatar role={role} name={name} src={imageUrl} size={96} />
          )}
          {uploading ? (
            <span
              className={cn(
                "absolute inset-0 flex items-center justify-center bg-white/70 text-royal-9",
                isStudent ? "rounded-full" : "rounded-[16px]",
              )}
            >
              <Spinner size={24} />
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className={cn("flex flex-wrap items-center gap-2", busy && "opacity-50")}>
            {hasImage ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={openPicker}
                  disabled={busy}
                >
                  Changer
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void remove()}
                  disabled={busy}
                  className="text-red-11 hover:bg-red-2 hover:text-red-12"
                >
                  Retirer
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={openPicker}
                disabled={busy}
              >
                {isStudent ? "Ajouter une photo" : "Ajouter un logo"}
              </Button>
            )}
          </div>
          {uploading ? (
            <span className="inline-flex items-center gap-2 text-[13px] leading-[1.45] text-slate-11">
              <Spinner size={16} />
              Envoi en cours…
            </span>
          ) : removing ? (
            <span className="inline-flex items-center gap-2 text-[13px] leading-[1.45] text-slate-11">
              <Spinner size={16} />
              Suppression…
            </span>
          ) : (
            <span className="text-[13px] leading-[1.45] text-slate-11">{helper}</span>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={CROP_FILE_INPUT_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void handleFile(event)}
      />

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 text-[13px] leading-[1.4] text-destructive-text"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-[3px] h-[14px] w-[14px] shrink-0 text-red-9"
            strokeWidth={1.8}
          />
          <span>{error}</span>
        </p>
      ) : null}

      <ImageCropDialog source={pending} role={role} onCancel={cancelCrop} onConfirm={confirmCrop} />
    </div>
  );
}
