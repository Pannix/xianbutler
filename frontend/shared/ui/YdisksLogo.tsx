import React from 'react';

interface YdisksLogoProps {
  /** className 表示附加的 CSS 类名。 */
  className?: string;
}

interface YdisksBrandIconProps {
  /** sizeClass 指定品牌图标尺寸相关的 Tailwind 类名，而非业务数量。 */
  sizeClass?: string;
  /** logoClassName 表示品牌图标的 CSS 类名。 */
  logoClassName?: string;
}

// YdisksLogo 渲染闲掌柜品牌标志：盾牌代表守护，鱼代表闲鱼平台，领结代表管家服务。
const YdisksLogo: React.FC<YdisksLogoProps> = ({ className = 'w-full h-full text-white' }) => (
  <svg className={className} viewBox="0 0 256 256" aria-hidden="true">
    <g fill="currentColor">
      {/* 盾牌外轮廓 */}
      <path d="M128,20 C150,34 178,42 208,46 L208,124 C208,178 174,216 128,238 C82,216 48,178 48,124 L48,46 C78,42 106,34 128,20 Z M128,36 C104,48 82,55 60,58 L60,124 C60,170 88,204 128,224 C168,204 196,170 196,124 L196,58 C174,55 152,48 128,36 Z" />
      {/* 鱼身轮廓 */}
      <path d="M62,116 C86,90 122,84 156,96 C172,102 184,112 192,124 C184,136 172,146 156,152 C122,164 86,158 62,132 C74,128 74,120 62,116 Z M84,116 C104,110 130,110 150,118 C158,121 164,124 168,128 C164,132 158,135 150,138 C130,146 104,146 84,140 C92,134 92,122 84,116 Z" />
      {/* 鱼尾 */}
      <path d="M62,116 C48,100 40,96 30,96 L38,124 L30,152 C40,152 48,148 62,132 C54,128 54,120 62,116 Z" />
      {/* 鱼眼 */}
      <circle cx="150" cy="124" r="7" />
      {/* 领结 */}
      <path d="M128,168 L104,158 C96,155 90,160 90,168 C90,176 96,181 104,178 L128,170 Z M128,168 L152,158 C160,155 166,160 166,168 C166,176 160,181 152,178 L128,170 Z" />
    </g>
  </svg>
);

// YdisksBrandIcon 渲染品牌图标：渐变圆角底板 + 品牌标志。
export const YdisksBrandIcon: React.FC<YdisksBrandIconProps> = ({
  sizeClass = 'w-12 h-12',
  logoClassName = 'w-full h-full text-white',
}) => (
  <div className="relative z-10 flex items-center justify-center">
    <div className="absolute -inset-1 bg-blue-500/20 rounded-xl blur opacity-25" />
    <div className={`relative ${sizeClass} rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="login-squircle-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--color-brand))" />
            <stop offset="100%" stopColor="rgb(var(--color-brand-light))" />
          </linearGradient>
        </defs>
        <path d="M 114.00 60.00 L 113.83 71.48 L 113.31 78.16 L 112.44 83.67 L 111.22 88.46 L 109.66 92.71 L 107.75 96.49 L 105.48 99.87 L 102.86 102.86 L 99.87 105.48 L 96.49 107.75 L 92.71 109.66 L 88.46 111.22 L 83.67 112.44 L 78.16 113.31 L 71.48 113.83 L 60.00 114.00 L 48.52 113.83 L 41.84 113.31 L 36.33 112.44 L 31.54 111.22 L 27.29 109.66 L 23.51 107.75 L 20.13 105.48 L 17.14 102.86 L 14.52 99.87 L 12.25 96.49 L 10.34 92.71 L 8.78 88.46 L 7.56 83.67 L 6.69 78.16 L 6.17 71.48 L 6.00 60.00 L 6.17 48.52 L 6.69 41.84 L 7.56 36.33 L 8.78 31.54 L 10.34 27.29 L 12.25 23.51 L 14.52 20.13 L 17.14 17.14 L 20.13 14.52 L 23.51 12.25 L 27.29 10.34 L 31.54 8.78 L 36.33 7.56 L 41.84 6.69 L 48.52 6.17 L 60.00 6.00 L 71.48 6.17 L 78.16 6.69 L 83.67 7.56 L 88.46 8.78 L 92.71 10.34 L 96.49 12.25 L 99.87 14.52 L 102.86 17.14 L 105.48 20.13 L 107.75 23.51 L 109.66 27.29 L 111.22 31.54 L 112.44 36.33 L 113.31 41.84 L 113.83 48.52 Z" fill="url(#login-squircle-gradient)" />
      </svg>
      <div className="relative z-10 flex items-center justify-center w-full h-full">
        <YdisksLogo className={logoClassName} />
      </div>
    </div>
  </div>
);

export default YdisksLogo;
