import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
}

const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type)) {
      setError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 1_200_000) {
      setError('Image size must be under 1.2 MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0B0D12]">
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-slate-500" />
          )}
        </div>

        <div className="flex-1 min-w-[200px] space-y-2">
          <input
            type="url"
            value={value.startsWith('data:') ? '' : value}
            onChange={(e) => {
              setError('');
              onChange(e.target.value);
            }}
            placeholder={
              value.startsWith('data:')
                ? 'Uploaded image stored (paste URL to replace)'
                : 'Paste https:// image URL or upload below'
            }
            className="w-full rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/40 hover:text-amber-300"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Image</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>
      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
