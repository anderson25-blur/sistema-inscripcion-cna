export function WhatsAppIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.1a9.7 9.7 0 0 0-8.34 14.65L2.3 21.7l5.08-1.33A9.7 9.7 0 1 0 12 2.1Zm0 17.62a7.9 7.9 0 0 1-4.03-1.1l-.3-.18-2.99.78.8-2.91-.2-.3A7.9 7.9 0 1 1 12 19.72Z"
      />
      <path
        fill="currentColor"
        d="M16.16 13.88c-.23-.12-1.37-.68-1.58-.76-.21-.08-.36-.12-.51.12-.15.23-.6.76-.73.91-.13.16-.27.18-.5.06-.23-.12-.98-.36-1.86-1.15-.69-.61-1.16-1.37-1.3-1.6-.14-.23-.02-.36.1-.48.1-.1.23-.27.34-.4.11-.14.15-.24.23-.39.08-.15.04-.29-.02-.4-.06-.12-.52-1.26-.72-1.72-.19-.45-.38-.39-.52-.4h-.44c-.15 0-.4.06-.6.29-.2.23-.78.76-.78 1.86s.8 2.16.9 2.3c.11.16 1.56 2.38 3.78 3.34.53.23.95.37 1.27.47.53.17 1.02.15 1.4.09.43-.07 1.37-.56 1.56-1.1.2-.54.2-1 .14-1.1-.06-.1-.21-.16-.44-.28Z"
      />
    </svg>
  );
}

export function ExcelIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M7 2.5h8l4.5 4.5v14a.5.5 0 0 1-.5.5H7a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" fill="currentColor" fillOpacity=".16" />
      <path d="M15 2.5V7h4.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="2" y="8" width="11.5" height="10.5" rx="1.7" fill="currentColor" />
      <path d="m5 10.7 5.5 5.1m0-5.1L5 15.8" stroke="#FBF8F2" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15 11h2.5M15 14h2.5M15 17h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function PdfIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M6.5 2.5h8l4.5 4.5v14a.5.5 0 0 1-.5.5h-12a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" fill="currentColor" fillOpacity=".16" />
      <path d="M14.5 2.5V7H19" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="2" y="10" width="15" height="8" rx="1.7" fill="currentColor" />
      <text x="9.5" y="15.8" textAnchor="middle" fontSize="5.4" fontWeight="800" fontFamily="DM Sans, Arial, sans-serif" fill="#FBF8F2">PDF</text>
    </svg>
  );
}

export function VerifiedSeal({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="m12 1.5 2.38 1.73 2.94-.17 1.03 2.76 2.55 1.55-.72 2.86 1.16 2.68-2.17 2.01-.2 2.96-2.85.72-1.67 2.48-2.8-1.01-2.8 1.01-1.67-2.48-2.85-.72-.2-2.96-2.17-2.01 1.16-2.68-.72-2.86 2.55-1.55 1.03-2.76 2.94.17Z"
      />
      <path d="m8 12.1 2.62 2.62 5.42-5.5" fill="none" stroke="#FBF8F2" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
