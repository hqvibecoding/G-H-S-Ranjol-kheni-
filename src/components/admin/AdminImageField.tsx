import React, { useState } from 'react';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import { ASSET_IMAGES } from '../../data/sampleData';
import { uploadToCloudinary } from '../../services/portalService';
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
}

const CURATED_PRESETS = [
  { label: 'Campus', url: ASSET_IMAGES.campusHero },
  { label: 'Dean', url: ASSET_IMAGES.facultyDean },
  { label: 'Science', url: ASSET_IMAGES.facultyScience },
  { label: 'Commerce', url: ASSET_IMAGES.facultyCommerce },
  { label: 'Chemistry', url: ASSET_IMAGES.facultyChem },
  { label: 'Math', url: ASSET_IMAGES.facultyMath },
  { label: 'Event', url: ASSET_IMAGES.eventConvocation },
  { label: 'Trophy', url: ASSET_IMAGES.sportsTrophy },
  { label: 'Grad', url: ASSET_IMAGES.studentGraduate },
  { label: 'Student 1', url: ASSET_IMAGES.studentBoyOne },
  { label: 'Student 2', url: ASSET_IMAGES.studentGirlOne },
  { label: 'Student 3', url: ASSET_IMAGES.studentBoyTwo },
];

export function AdminImageField({
  label,
  value,
  onChange,
  cloudName,
  uploadPreset,
  fallbackType = 'event',
  previewName = 'Preview',
  onErrorToast,
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!cloudName || !uploadPreset) {
      onErrorToast?.(
        'Configure Cloudinary Cloud Name & Upload Preset in College Info to upload local files, or paste an HTTPS image URL / pick a curated asset.'
      );
      e.target.value = '';
      return;
    }

    try {
      setUploading(true);
      const url = await uploadToCloudinary(file, cloudName, uploadPreset);
      onChange(url);
    } catch (err) {
      onErrorToast?.(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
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
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or select an asset preset below"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-blue-700" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto hide-scrollbar w-full pb-0.5">
              {CURATED_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-[11px] font-medium text-slate-700 hover:text-blue-800 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ImagePlus className="w-3 h-3" aria-hidden="true" />
                  {preset.label}
                </button>
              ))}
              {value && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-500 hover:text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
