export default function HexMark({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6C5CE7" />
          <stop offset="100%" stopColor="#4C7DF0" />
        </linearGradient>
      </defs>
      <polygon
        points="50,3 93,26 93,74 50,97 7,74 7,26"
        fill="#0B0E14"
        stroke="url(#hexGrad)"
        strokeWidth="5"
      />
      <path
        d="M30 35 L58 35 L58 43 L38 43 L38 46 L54 46 L54 54 L38 54 L38 57 L58 57 L58 65 L30 65 Z"
        fill="url(#hexGrad)"
      />
    </svg>
  );
}
