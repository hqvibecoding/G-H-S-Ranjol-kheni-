import React, { useRef, useState } from 'react';
import { Crop, Loader2, Upload, X } from 'lucide-react';
import { uploadPortalImage } from '../../services/portalService';
import { normalizeImageUrl } from '../../utils/portalLogic';
import { LazyImage } from '../ui/LazyImage';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  cloudName?: string;
  uploadPreset?: string;
  fallbackType?: 'faculty' | 'student' | 'event' | 'sport' | 'campus';
  previewName?: string;
  onErrorToast?: (msg: string) => void;
  onAdjustPhoto?: () => void;
  onFileSelectedForCrop?: (file: File) => void;
}

export function AdminImageField({
  label,
  value,
  onChange,
  cloudName,
  uploadPreset,
  fallbackType = 'event',
  previewName = 'Preview',
  onErrorToast,
  onAdjustPhoto,
  onFileSelectedForCrop,
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const cancelRef = useRef<(() => void) | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (onFileSelectedForCrop) {
      onFileSelectedForCrop(file);
      return;
    }

    try {
      setUploading(true);
      setProgress(2);
      const url = await uploadPortalImage(file, cloudName, uploadPreset, {
        maxDimension: fallbackType === 'faculty' || fallbackType === 'student' ? 960 : 1600,
        onProgress: (pct) => setProgress(pct),
        onRegisterCancel: (fn) => {
          cancelRef.current = fn;
        },
      });
      onChange(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      if (!msg.toLowerCase().includes('canceled')) {
        onErrorToast?.(msg);
      }
    } finally {
      cancelRef.current = null;
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`w-20 h-20 overflow-hidden border border-slate-200 bg-slate-50 shrink-0 ${
            fallbackType === 'faculty' ? 'rounded-full ring-2 ring-blue-100' : 'rounded-xl'
          }`}
        >
          <LazyImage
            src={value}
            alt={previewName}
            fallbackType={fallbackType}
            fallbackName={previewName}
            wrapperClassName="w-full h-full"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(normalizeImageUrl(e.target.value))}
            placeholder="Upload photo below or paste HTTPS image URL"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors ${
                uploading ? 'opacity-70 pointer-events-none' : ''
              }`}
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-blue-700" />
              )}
              <span>{uploading ? `Uploading ${progress}%` : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {uploading && (
              <button
                type="button"
                onClick={() => cancelRef.current?.()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}

            {onAdjustPhoto && (
              <button
                type="button"
                onClick={onAdjustPhoto}
                data-testid="adjust-portrait-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-blue-900 transition-colors cursor-pointer"
              >
                <Crop className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adjust &amp; Crop</span>
              </button>
            )}

            {uploading && (
              <div className="w-full space-y-1">
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 transition-all duration-150"
                    style={{ width: `${Math.max(4, progress)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Auto-optimizing to crisp HD WebP for instant loading ({progress}%)
                </p>
              </div>
            )}

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 whitespace-nowrap shrink-0 transition-colors"
              >
                Remove Photo
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
