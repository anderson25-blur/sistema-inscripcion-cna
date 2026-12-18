import { useState } from 'react';

export default function InstitutionalLogo({ className = 'h-16 w-16', title = 'Logo del IESTP Andrés Avelino Cáceres Dorregaray' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`grid place-items-center rounded-full bg-[#30252B] font-display text-sm font-bold text-[#E28A68] ring-2 ring-[#C45D43]/70 ${className}`}
        role="img"
        aria-label={title}
      >
        IESTP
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
