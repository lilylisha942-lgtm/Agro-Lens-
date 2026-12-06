export function BotanicalBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <div className="agrolens-grain absolute inset-0" />
      {/* Top-right delicate botanical stem line art */}
      <svg
        className="absolute -top-10 -right-12 w-[420px] h-[420px] text-[#34483B] opacity-[0.055]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path
          d="M340 40C260 95 215 170 190 290"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M245 130C195 110 155 125 135 162C178 175 220 162 245 130Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M220 195C265 182 308 198 328 232C284 244 242 228 220 195Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M200 245C150 232 114 248 96 282C138 292 178 278 200 245Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <circle cx="290" cy="86" r="24" stroke="#BD7052" strokeWidth="1" strokeDasharray="3 4" />
      </svg>

      {/* Bottom-left organic botanical contour */}
      <svg
        className="absolute -bottom-16 left-56 w-[360px] h-[360px] text-[#BD7052] opacity-[0.05]"
        viewBox="0 0 360 360"
        fill="none"
      >
        <path
          d="M30 330C95 260 155 215 260 185"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M115 248C95 198 112 158 148 138C162 182 148 224 115 248Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M178 212C205 245 245 256 282 242C264 202 222 192 178 212Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

export function AgroLensLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#BD7052" />
      <path
        d="M10 25C10.5 16.5 16.5 11 26 10.5C25.5 19.5 20 25.5 11.5 26"
        stroke="#FAF7F1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 26L20.5 15.5"
        stroke="#F1DED1"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="13.5" r="1.75" fill="#FAF7F1" />
    </svg>
  );
}
