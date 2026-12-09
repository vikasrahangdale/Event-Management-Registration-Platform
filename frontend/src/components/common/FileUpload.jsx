import { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { cn, readFileAsDataURL } from '../../utils/helpers';

const ASPECT_CLASSES = {
  square: 'w-24 h-24 rounded-2xl',
  wide: 'w-full h-44 rounded-xl',
  banner: 'w-full h-52 rounded-2xl',
};

export default function FileUpload({
  label,
  value,
  onChange,
  accept = 'image/*',
  helpText = 'PNG, JPG, SVG or WEBP up to 5MB',
  aspect = 'wide',
}) {
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataURL(file);
    onChange(dataUrl);
  };

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-main mb-1.5">{label}</label>}

      {value ? (
        <div>
          <img
            src={value}
            alt={label || 'Uploaded image'}
            className={cn(
              'object-cover border border-theme bg-[#FFF3C8] dark:bg-[#122328]',
              ASPECT_CLASSES[aspect] || ASPECT_CLASSES.wide
            )}
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-xs font-medium text-[#34A99D] dark:text-[#E5CB90] hover:underline cursor-pointer"
            >
              Replace image
            </button>
            <span className="text-muted text-xs">•</span>
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-xl border-2 border-dashed border-[#E5CB90] dark:border-[#2F5965] hover:border-[#34A99D] bg-[#FFF3C8]/45 dark:bg-[#1D3840] p-6 text-center transition cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFF3C8] dark:bg-[#122328] border border-[#E5CB90] dark:border-[#2F5965] text-[#34A99D] flex items-center justify-center mx-auto mb-2.5">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-main">Click to upload image</p>
          <p className="text-xs text-muted mt-1">{helpText}</p>
        </button>
      )}

      <input ref={inputRef} type="file" accept={accept} onChange={handleFile} className="hidden" />
    </div>
  );
}
