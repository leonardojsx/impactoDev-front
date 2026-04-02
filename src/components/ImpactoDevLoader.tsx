import "./ImpactoDevLoader.css";

export function ImpactoDevLoader() {
  return (
    <div className="impacto-loader-container">
      <svg
        viewBox="0 0 520 220"
        className="impacto-loader-svg"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Carregando ImpactoDev"
        role="img"
      >
        <defs>
          <linearGradient id="liquidGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="50%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>

          <clipPath id="textClip">
            <text
              x="260"
              y="125"
              textAnchor="middle"
              className="impacto-text-base"
            >
              ImpactoDev
            </text>
          </clipPath>
        </defs>

        <rect width="520" height="220" fill="transparent" />

        <g clipPath="url(#textClip)">
          <rect
            className="liquid-fill-base"
            x="70"
            y="78"
            width="380"
            height="90"
            fill="url(#liquidGradient)"
            opacity="0.22"
          />

          <path
            className="liquid-wave liquid-wave-back"
            d="M40 120 C 90 105, 140 135, 190 120 S 290 105, 340 120 S 440 135, 490 120 L 490 220 L 40 220 Z"
            fill="url(#liquidGradient)"
            opacity="0.55"
          />

          <path
            className="liquid-wave liquid-wave-front"
            d="M40 112 C 90 95, 140 129, 190 112 S 290 95, 340 112 S 440 129, 490 112 L 490 220 L 40 220 Z"
            fill="url(#liquidGradient)"
            opacity="0.92"
          />

          <path
            className="liquid-shine"
            d="M40 108 C 90 93, 140 123, 190 108 S 290 93, 340 108 S 440 123, 490 108"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        <text
          x="260"
          y="125"
          textAnchor="middle"
          className="impacto-text-stroke"
        >
          ImpactoDev
        </text>
      </svg>

      <div className="impacto-loader-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}