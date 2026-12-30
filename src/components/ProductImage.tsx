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
        className={`flex flex-col items-center justify-center bg-[#E0F2FE] text-[#0369A1]/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Snowflake className="w-7 h-7 mb-1.5 text-[#0284C7]/60" />
        <span className="text-xs font-medium line-clamp-2 max-w-[14ch]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#E0F2FE]/60 ${className}`}>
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
