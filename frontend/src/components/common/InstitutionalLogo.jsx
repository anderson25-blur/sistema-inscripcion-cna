import { useState } from 'react';

export default function InstitutionalLogo({ className = 'h-14 w-14', title = 'Logo del IESTP Andrés Avelino Cáceres Dorregaray' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`grid place-items-center rounded-xl bg-ink font-display text-xs font-bold text-cyanx-light ring-1 ring-cyanx/40 ${className}`}
        role="img"
        aria-label={title}
      >
        CNA
      </div>
    );
  }

  return (
    <img
      src="/images/logo-institucion.png"
      alt={title}
      className={`${className} object-contain`}
      onError={() => setFailed(true)}
    />
  );
}
