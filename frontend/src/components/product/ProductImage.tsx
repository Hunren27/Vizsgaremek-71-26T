import { useState } from 'react';
import { productService } from '../../api';

interface ProductImageProps {
  id: number;
  name: string;
  imageType: string | null;
  size?: number;
  eager?: boolean;
}

export function ProductImage({ id, name, imageType, size, eager }: ProductImageProps) {
  const [failed, setFailed] = useState<string>();
  const src = imageType ? productService.imageUrl(id) : null;
  const dimension = size ?? '100%';

  return (
    <span className="d-inline-flex align-items-center justify-content-center bg-light text-muted flex-shrink-0"
      style={{ width: dimension, height: dimension, aspectRatio: '1 / 1' }}>
      {src && failed !== src ? (
        <img src={src} alt={name} loading={eager ? 'eager' : 'lazy'} decoding="async"
          className="w-100 h-100 object-fit-contain" onError={() => setFailed(src)} />
      ) : (
        <span className={size ? 'small' : 'fs-1 fw-light'} role="img" aria-label={`${name} – nincs kép`}>
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
