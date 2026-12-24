import {useState} from 'react';
import {Snowflake} from 'lucide-react';
import type {ProductCropStyle} from '../types.ts';
import {isSafeImageUrl} from '../utils/format.ts';

interface ProductImageProps {
  src: string;
  alt: string;
  cropStyle?: ProductCropStyle;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

export function ProductImage({
  src,
  alt,
  cropStyle,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = isSafeImageUrl(src) && !failed;

  if (!validSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E8EDF2] text-[#102B46]/60 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Snowflake className="w-7 h-7 mb-1.5 text-[#102B46]/40" />
        <span className="text-xs font-medium line-clamp-2 max-w-[14ch]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#ECEFF3] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{
          objectPosition: cropStyle?.objectPosition || 'center center',
          transform: cropStyle?.scale ? `scale(${cropStyle.scale})` : undefined,
          filter: cropStyle?.filter || undefined,
        }}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
