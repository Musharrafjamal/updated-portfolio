export function Postage() {
  return (
    <div className="postage" aria-hidden="true">
      <svg className="landscape" viewBox="0 0 100 120" fill="#344d37">
        <defs>
          <pattern
            id="etch"
            patternUnits="userSpaceOnUse"
            width="3"
            height="3"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V3" stroke="#f9f3cb" strokeWidth="1.2" />
          </pattern>
          <path
            id="ridge"
            d="M0 69L14 53 21 56 39 32 52 50 61 45 80 64 100 54V93H0Z"
          />
          <path
            id="fir"
            d="M0 0l-5 15 3-1-6 12 4-1-7 12h22L4 25l4 1-6-12 3 1Z"
          />
        </defs>
        <rect width="100" height="120" fill="#e3e8bd" />
        <circle cx="71" cy="32" r="15" fill="#e58347" />
        <use href="#ridge" fill="#72835c" />
        <use href="#ridge" fill="url(#etch)" />
        <path d="M39 32L20 64l18-18 4 5-3-10 9 6Z" fill="#fff8d9" />
        <path d="M0 62Q45 87 100 60V120H0Z" />
        <path
          d="M63 70Q31 77 56 79T24 100H65Q88 83 61 80T63 70"
          fill="#f8efc5"
        />
        {[0, 11, 22, 32, 85, 96].map((x, i) => (
          <use
            key={x}
            href="#fir"
            transform={`translate(${x} ${[39, 49, 55, 65, 48, 35][i]})`}
          />
        ))}
        <path d="M0 96H100" stroke="#e3e8bd" />
        <text x="7" y="112" fill="#fff9db" fontSize="10" letterSpacing="2">
          POST
        </text>
        <text
          x="92"
          y="113"
          fill="#fff9db"
          fontFamily="Georgia"
          fontSize="16"
          textAnchor="end"
        >
          01
        </text>
        <path
          d="M13 8v16M5 16h16M7 10l12 12M7 22l12-12"
          stroke="#344d37"
          strokeWidth="3"
        />
      </svg>
      <svg
        className="postmark"
        viewBox="0 0 180 90"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="46" cy="45" r="40" />
        <circle cx="46" cy="45" r="33" />
        <path d="M46 25v40M26 45h40M32 31l28 28M32 59l28-28" strokeWidth="6" />
        {[23, 34, 45, 56, 67].map((y) => (
          <path key={y} d={`M94 ${y}q20 -12 40 0t40 0`} />
        ))}
      </svg>
    </div>
  );
}
