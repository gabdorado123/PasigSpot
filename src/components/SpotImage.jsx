import { useState, useEffect } from 'react';

function buildThemedSvg(theme = 'park', label = '') {
  const palettes = {
    park: { bg1: '#DBEAFE', bg2: '#ECFDF5', accent: '#15803D', sub: '#0284C7' },
    heritage: { bg1: '#FEF3C7', bg2: '#FDE68A', accent: '#92400E', sub: '#B45309' },
    food: { bg1: '#FFF7ED', bg2: '#FFEDD5', accent: '#EA580C', sub: '#0A2E52' },
    church: { bg1: '#E0F2FE', bg2: '#FEF9C3', accent: '#CA8A04', sub: '#92400E' },
    monument: { bg1: '#EFF6FF', bg2: '#E2E8F0', accent: '#1E3A8A', sub: '#334155' },
  };

  const p = palettes[theme] || palettes.park;
  const safeLabel = label.replace(/[<>&"']/g, '');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.bg1}"/>
          <stop offset="100%" stop-color="${p.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <circle cx="660" cy="110" r="95" fill="${p.sub}" opacity="0.12"/>
      <circle cx="140" cy="360" r="130" fill="${p.accent}" opacity="0.12"/>
      <rect x="180" y="150" width="440" height="170" rx="14" fill="#FFFFFF" opacity="0.78"/>
      <rect x="220" y="185" width="140" height="100" rx="8" fill="${p.accent}" opacity="0.22"/>
      <rect x="380" y="185" width="200" height="18" rx="6" fill="${p.accent}" opacity="0.45"/>
      <rect x="380" y="216" width="150" height="14" rx="6" fill="${p.sub}" opacity="0.3"/>
      <rect x="380" y="244" width="175" height="14" rx="6" fill="${p.sub}" opacity="0.2"/>
      <text x="400" y="385" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="${p.accent}" opacity="0.85">${safeLabel}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function SpotImage({
  spot,
  src,
  alt,
  theme = 'park',
  priority = false,
  className = '',
}) {
  const targetSrc = src || spot?.image_url || spot?.gallery?.[0]?.url || '';
  const targetAlt = alt || spot?.name || 'Pasig destination';

  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    setUseFallback(false);
  }, [targetSrc]);

  const fallbackSrc = buildThemedSvg(theme, targetAlt);
  const resolvedSrc = useFallback || !targetSrc ? fallbackSrc : targetSrc;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100">
      <img
        src={resolvedSrc}
        alt={targetAlt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => {
          if (!useFallback) {
            setUseFallback(true);
          }
        }}
        className={`block w-full h-full object-cover object-center ${className}`}
      />
    </div>
  );
}