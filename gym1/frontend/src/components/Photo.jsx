import { useState } from 'react';
import { photoUrls } from '../utils/format';

export function Photo({ pkey, alt = '', className = '' }) {
  const { remote, local } = photoUrls(pkey);
  const [src, setSrc] = useState(remote);
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => {
        if (src !== local) setSrc(local);
      }}
    />
  );
}
