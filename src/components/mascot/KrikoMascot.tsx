import React from 'react';

export type KrikoMood = 'happy' | 'cheering' | 'thinking' | 'sad' | 'crowned';

interface KrikoMascotProps {
  mood?: KrikoMood;
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Original Krillingo mascot: Kriko the Explorer Krill.
 * Custom vector artwork with mood-driven facial expressions and explorer bandana.
 */
export const KrikoMascot: React.FC<KrikoMascotProps> = ({
  mood = 'happy',
  size = 96,
  className = '',
  decorative = false,
}) => {
  const bodyColor = mood === 'sad' ? '#FF877A' : '#FF6B57';
  const bellyColor = '#FFD7CE';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
    >
      {!decorative && <title>Kriko the Krillingo mascot ({mood})</title>}

      {/* Soft sea-foam shadow */}
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="#E5E7EB" />

      {/* Explorer Leaf Crown when crowned */}
      {mood === 'crowned' && (
        <path
          d="M44 22l8-11 8 8 8-8 8 11H44z"
          fill="#FFC800"
          stroke="#D99B00"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {/* Antennae */}
      <path
        d="M44 35c-9-11-20-14-25-11 8 3 13 9 16 17"
        stroke="#FF9600"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M55 28c-4-12-10-18-15-18 4 6 6 12 6 20"
        stroke="#FFC800"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Tail fin */}
      <path
        d="M27 77l-14 8 6 9 14-8-6-9z"
        fill="#FF8C7A"
        stroke="#E04F3D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Main curved krill body */}
      <path
        d="M28 73c0-25 18-45 43-45 14 0 26 7 30 17-5 2-9 7-10 13 6 3 10 9 10 16 0 14-14 23-33 23-23 0-40-10-40-24z"
        fill={bodyColor}
        stroke="#D94534"
        strokeWidth="3"
      />

      {/* Shell segments */}
      <path d="M36 66c6 4 14 5 22 4" stroke="#E04F3D" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M33 76c6 3 15 4 24 3" stroke="#E04F3D" strokeWidth="2.5" strokeLinecap="round" />

      {/* Belly highlight */}
      <ellipse cx="66" cy="81" rx="20" ry="8" fill={bellyColor} opacity="0.85" />

      {/* Green explorer neckerchief */}
      <path
        d="M46 57c12 8 28 8 42 1l-4 11c-12 6-26 5-35-2l-3-10z"
        fill="#58CC02"
        stroke="#46A302"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Little flipper arms */}
      {mood === 'cheering' ? (
        <>
          <path d="M46 66l-13-14" stroke="#D94534" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M90 64l13-14" stroke="#D94534" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M52 75l-8 10" stroke="#D94534" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 75l8 10" stroke="#D94534" strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      <circle cx="67" cy="44" r="8" fill="#FFFFFF" />
      <circle cx="85" cy="45" r="7.5" fill="#FFFFFF" />

      {mood === 'sad' ? (
        <>
          <circle cx="67" cy="46" r="3.8" fill="#1F2937" />
          <circle cx="85" cy="47" r="3.5" fill="#1F2937" />
          <path d="M62 36l9 3" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M89 37l-8 3" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="69" cy="43" r="3.8" fill="#1F2937" />
          <circle cx="87" cy="44" r="3.5" fill="#1F2937" />
          <path d="M62 35h10" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="68.5" cy="44" r="4" fill="#1F2937" />
          <circle cx="86.5" cy="45" r="3.7" fill="#1F2937" />
          <circle cx="70" cy="42.5" r="1.4" fill="#FFFFFF" />
          <circle cx="88" cy="43.5" r="1.3" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth */}
      {mood === 'sad' ? (
        <path
          d="M68 57c4-3 10-3 14 0"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : mood === 'thinking' ? (
        <circle cx="77" cy="56" r="2.6" fill="#FFFFFF" />
      ) : (
        <path
          d="M67 54c4 5 12 5 17 0"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Sparkles for cheering */}
      {mood === 'cheering' && (
        <>
          <path d="M18 42l3-7 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFC800" />
          <path d="M98 20l2-5 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#58CC02" />
        </>
      )}
    </svg>
  );
};
