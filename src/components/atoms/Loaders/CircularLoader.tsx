import React from 'react'

interface CircularLoaderProps {
  size?: number;
  color?: string;
  thickness?: number;
  className?: string;
}

const CircularLoader: React.FC<CircularLoaderProps> = ({ 
  size = 40, 
  color = "#FF3F28", 
  thickness = 4,
  className = ""
}) => {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`inline-block ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="animate-spin"
        style={{ animationDuration: '1.4s' }}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={thickness}
        />
        {/* Animated circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.6} ${circumference}`}
          strokeDashoffset={circumference * 0.25}
          style={{
            transformOrigin: 'center',
            animation: 'spin 1.4s linear infinite'
          }}
        />
      </svg>
    </div>
  );
};

export default CircularLoader; 