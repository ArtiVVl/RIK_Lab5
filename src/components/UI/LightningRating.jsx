import { useState } from 'react';
import { Zap } from 'lucide-react';

export function LightningRating({ rating, setRating, interactive = true, size = 24 }) {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating;

  const handleMouseMove = (e, bolt) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const fractional = Math.round((x / rect.width) * 10) / 10;
    setHoverRating(bolt - 1 + fractional);
  };

  const handleClick = (e, bolt) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const fractional = Math.round((x / rect.width) * 10) / 10;
    setRating(bolt - 1 + fractional);
  };

  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((bolt) => {
        const fill = Math.max(0, Math.min(1, displayRating - (bolt - 1)));
        return (
          <div
            key={bolt}
            className={`relative ${interactive ? 'cursor-pointer hover:scale-125' : ''} transition-transform duration-200`}
            onMouseMove={(e) => handleMouseMove(e, bolt)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            onClick={(e) => handleClick(e, bolt)}
            style={{ width: size, height: size }}
          >
            <Zap
              size={size}
              className="text-white/10"
              fill="currentColor"
            />
            <div
              className="absolute top-0 left-0 overflow-hidden transition-all duration-300"
              style={{ width: `${fill * 100}%` }}
            >
              <Zap
                size={size}
                className="text-accent drop-shadow-[0_0_15px_rgba(254,231,21,1)]"
                fill="url(#lightning-gradient)"
              />
            </div>
            {/* SVG Gradient definition */}
            <svg width="0" height="0" className="absolute">
              <defs>
                <linearGradient id="lightning-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FEE715" />
                  <stop offset="100%" stopColor="#FFA500" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
