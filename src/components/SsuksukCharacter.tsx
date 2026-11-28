import React from 'react';

interface SsuksukProps {
  stage?: 1 | 2 | 3 | 4 | 5;
  size?: number;
  className?: string;
}

/** Cute sprout mascot '쑥쑥이' rendered in crisp original SVG */
export const SsuksukAvatar: React.FC<SsuksukProps> = ({ stage = 3, size = 64, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="AI 성장 도우미 쑥쑥이 캐릭터"
    >
      {/* Soft halo */}
      <circle cx="60" cy="64" r="50" fill="#EDE9FE" />
      {/* Sprout stem */}
      <path d="M60 40 C60 28, 60 24, 60 18" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
      {/* Left leaf */}
      <path
        d="M60 25 C46 14, 34 22, 42 33 C47 39, 57 35, 60 28 Z"
        fill="#22C55E"
        stroke="#15803D"
        strokeWidth="2"
      />
      {/* Right leaf */}
      <path
        d="M60 23 C73 10, 88 18, 80 30 C75 37, 64 33, 60 26 Z"
        fill="#4ADE80"
        stroke="#15803D"
        strokeWidth="2"
      />
      {/* Higher stage crown star / flower */}
      {stage >= 4 && (
        <path
          d="M60 6 L62.6 12.2 L69.2 12.7 L64.1 17 L65.7 23.4 L60 19.8 L54.3 23.4 L55.9 17 L50.8 12.7 L57.4 12.2 Z"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="1.2"
        />
      )}
      {/* Character body (warm seed/sprout pod) */}
      <ellipse cx="60" cy="70" rx="34" ry="31" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3.5" />
      {/* Subtle purple collar/scarf */}
      <path d="M35 88 Q60 99 85 88 Q79 101 60 102 Q41 101 35 88 Z" fill="#8B5CF6" />
      {/* Eyes */}
      <circle cx="48" cy="65" r="4.2" fill="#1E293B" />
      <circle cx="72" cy="65" r="4.2" fill="#1E293B" />
      <circle cx="49.5" cy="63.5" r="1.4" fill="#FFFFFF" />
      <circle cx="73.5" cy="63.5" r="1.4" fill="#FFFFFF" />
      {/* Warm cheeks */}
      <ellipse cx="39" cy="72" rx="5" ry="3" fill="#FBCFE8" />
      <ellipse cx="81" cy="72" rx="5" ry="3" fill="#FBCFE8" />
      {/* Friendly smile */}
      <path d="M51 74 Q60 82 69 74" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Stage 5 sparkles */}
      {stage === 5 && (
        <>
          <circle cx="20" cy="36" r="3" fill="#FBBF24" />
          <circle cx="101" cy="40" r="3.5" fill="#F472B6" />
          <circle cx="96" cy="88" r="2.5" fill="#34D399" />
        </>
      )}
    </svg>
  );
};

interface GrowthTreeProps {
  stage: 1 | 2 | 3 | 4 | 5;
  stageName: string;
  level: number;
  xp: number;
  progressPercent: number;
  compact?: boolean;
}

/** Interactive 5-stage Growth Tree SVG reacting to cumulative XP */
export const GrowthTreeVisual: React.FC<GrowthTreeProps> = ({
  stage,
  stageName,
  level,
  xp,
  progressPercent,
  compact = false,
}) => {
  return (
    <div className={`flex flex-col items-center ${compact ? 'py-2' : 'py-4'}`}>
      <svg
        viewBox="0 0 260 220"
        className={compact ? 'w-44 h-36' : 'w-64 h-52'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`성장 나무 단계: ${stageName}`}
      >
        {/* Sky backdrop */}
        <rect x="10" y="10" width="240" height="200" rx="24" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Warm sun */}
        <circle cx="212" cy="46" r="16" fill="#FEF3C7" />
        <circle cx="212" cy="46" r="10" fill="#FBBF24" />

        {/* Ground mound */}
        <path d="M24 186 Q130 162 236 186 L236 202 Q130 208 24 202 Z" fill="#DCFCE7" />
        <ellipse cx="130" cy="184" rx="58" ry="11" fill="#86EFAC" />

        {/* Stage 1: 씨앗 */}
        {stage === 1 && (
          <g>
            <ellipse cx="130" cy="176" rx="16" ry="12" fill="#A16207" stroke="#713F12" strokeWidth="2.5" />
            <path d="M126 172 Q130 166 135 170" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
            <path d="M130 164 Q130 156 134 152" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Stage 2: 새싹 */}
        {stage === 2 && (
          <g>
            <path d="M130 182 Q129 156 130 138" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
            <path d="M130 144 C108 124, 96 142, 114 152 C121 156, 128 152, 130 144 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
            <path d="M130 140 C150 118, 166 136, 148 150 C140 155, 132 150, 130 140 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          </g>
        )}

        {/* Stage 3: 어린 나무 */}
        {stage === 3 && (
          <g>
            <path d="M124 184 L126 122 L134 122 L136 184 Z" fill="#92400E" />
            <path d="M128 144 L108 128" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            <path d="M132 138 L152 124" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            <circle cx="130" cy="106" r="30" fill="#22C55E" />
            <circle cx="104" cy="118" r="21" fill="#4ADE80" />
            <circle cx="156" cy="118" r="21" fill="#16A34A" />
            <circle cx="130" cy="86" r="20" fill="#4ADE80" />
          </g>
        )}

        {/* Stage 4: 성장 나무 */}
        {stage === 4 && (
          <g>
            <path d="M119 184 Q124 148 122 108 L138 108 Q136 148 141 184 Z" fill="#78350F" />
            <path d="M126 136 L94 114" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
            <path d="M134 132 L166 112" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
            <circle cx="130" cy="90" r="40" fill="#16A34A" />
            <circle cx="94" cy="108" r="28" fill="#22C55E" />
            <circle cx="166" cy="108" r="28" fill="#22C55E" />
            <circle cx="114" cy="72" r="24" fill="#4ADE80" />
            <circle cx="148" cy="74" r="24" fill="#4ADE80" />
            {/* Fruits / buds */}
            <circle cx="102" cy="106" r="5" fill="#FBBF24" />
            <circle cx="152" cy="96" r="5" fill="#F472B6" />
            <circle cx="132" cy="68" r="5" fill="#FBBF24" />
          </g>
        )}

        {/* Stage 5: 꿈의 나무 */}
        {stage === 5 && (
          <g>
            <circle cx="130" cy="92" r="64" fill="#EDE9FE" opacity="0.65" />
            <path d="M116 184 Q122 146 120 100 L140 100 Q138 146 144 184 Z" fill="#78350F" />
            <path d="M124 134 L86 108" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <path d="M136 130 L174 106" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <circle cx="130" cy="86" r="46" fill="#16A34A" />
            <circle cx="88" cy="104" r="32" fill="#22C55E" />
            <circle cx="172" cy="104" r="32" fill="#22C55E" />
            <circle cx="110" cy="64" r="26" fill="#4ADE80" />
            <circle cx="152" cy="64" r="26" fill="#4ADE80" />
            {/* Dream stars & blossoms */}
            <circle cx="92" cy="98" r="6" fill="#FBBF24" />
            <circle cx="166" cy="96" r="6" fill="#F472B6" />
            <circle cx="130" cy="62" r="6.5" fill="#8B5CF6" />
            <circle cx="114" cy="84" r="5" fill="#60A5FA" />
            <circle cx="148" cy="82" r="5" fill="#FBBF24" />
            <path
              d="M130 22 L133 30 L141 31 L135 36 L137 44 L130 40 L123 44 L125 36 L119 31 L127 30 Z"
              fill="#FBBF24"
              stroke="#D97706"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>

      <div className="mt-2 text-center">
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-[#8B5CF6]">LEVEL {level}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-700">{stageName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-num">{xp.toLocaleString()} XP</span>
        </div>
        <div className="mt-2 w-48 h-2 bg-slate-100 rounded-full overflow-hidden mx-auto">
          <div
            className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
