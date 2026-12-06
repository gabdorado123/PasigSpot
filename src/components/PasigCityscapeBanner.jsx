import { useState } from 'react';

export default function PasigCityscapeBanner({ className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/images/pasig-cityscape-bg.png"
        alt=""
        aria-hidden="true"
        onError={() => setImgFailed(true)}
        className={`w-full h-24 sm:h-32 lg:h-36 object-cover object-bottom pointer-events-none select-none block ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`w-full h-24 sm:h-32 lg:h-36 pointer-events-none select-none block ${className}`}
    >
      <defs>
        <linearGradient id="pasigSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5FAFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <rect width="1440" height="160" fill="url(#pasigSky)" />

      {/* Sweeping Sky Highlight */}
      <path
        d="M0,130 Q260,85 520,125 T1040,0 L1440,0 L1440,160 L0,160 Z"
        fill="#E3F0FC"
        opacity="0.65"
      />

      {/* Distant Ortigas / Pasig High-Rise Towers */}
      <g fill="#C6DDF4" opacity="0.75">
        <rect x="372" y="68" width="34" height="72" rx="2" />
        <rect x="412" y="44" width="42" height="96" rx="2" />
        <rect x="462" y="76" width="32" height="64" rx="2" />
        <rect x="502" y="34" width="46" height="106" rx="2" />
        <rect x="556" y="54" width="38" height="86" rx="2" />
        <rect x="602" y="22" width="44" height="118" rx="2" />
        <rect x="654" y="42" width="40" height="98" rx="2" />
        <rect x="702" y="26" width="48" height="114" rx="2" />
        <rect x="758" y="48" width="42" height="92" rx="2" />
        <rect x="808" y="36" width="44" height="104" rx="2" />
        <rect x="860" y="60" width="36" height="80" rx="2" />
        <rect x="904" y="74" width="32" height="66" rx="2" />
        <rect x="1285" y="42" width="34" height="98" rx="2" />
        <rect x="1325" y="28" width="38" height="112" rx="2" />
        <rect x="1370" y="56" width="32" height="84" rx="2" />
      </g>

      {/* Cable-Stayed Bridge */}
      <g stroke="#9EC2E6" fill="none">
        <rect x="1144" y="10" width="10" height="135" fill="#9EC2E6" stroke="none" />
        <rect x="1402" y="14" width="10" height="131" fill="#9EC2E6" stroke="none" />

        <line x1="1149" y1="18" x2="1015" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="24" x2="1042" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="30" x2="1068" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="36" x2="1094" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="42" x2="1120" y2="114" strokeWidth="1.6" />

        <line x1="1149" y1="18" x2="1282" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="24" x2="1256" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="30" x2="1230" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="36" x2="1204" y2="114" strokeWidth="1.6" />
        <line x1="1149" y1="42" x2="1178" y2="114" strokeWidth="1.6" />

        <line x1="1407" y1="22" x2="1296" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="28" x2="1322" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="34" x2="1348" y2="114" strokeWidth="1.6" />
        <line x1="1407" y1="40" x2="1374" y2="114" strokeWidth="1.6" />

        <rect x="990" y="112" width="450" height="7" fill="#9EC2E6" stroke="none" />
      </g>

      {/* Riverside Tree Canopy Silhouette */}
      <path
        fill="#B6D4F0"
        d="M0,160 L0,136 Q180,144 360,134 Q385,118 415,126 Q445,112 480,124 Q515,110 550,124 Q585,114 620,126 Q660,114 700,128 Q740,118 780,130 Q820,116 865,128 Q910,118 955,130 Q1000,116 1045,126 Q1090,112 1135,124 Q1180,112 1225,126 Q1270,116 1315,128 Q1375,118 1440,126 L1440,160 Z"
      />
    </svg>
  );
}