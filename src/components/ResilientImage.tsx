import { useState, type ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackClassName = '',
  ...props
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Visual asset'}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C2E1E]/40 via-[#131A14] to-[#0B0F0C] text-[#E8EFE9]/60 border border-[#88A882]/20 ${className} ${fallbackClassName}`}
      >
        <ImageOff className="w-6 h-6 opacity-60 text-[#88A882]" />
        {(fallbackLabel || alt) && (
          <span className="text-xs uppercase tracking-wider px-4 text-center line-clamp-2">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      {...props}
    />
  );
}
