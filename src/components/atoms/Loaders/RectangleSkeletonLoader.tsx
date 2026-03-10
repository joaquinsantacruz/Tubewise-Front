import React from 'react'

interface RectangleSkeletonLoaderProps {
  className?: string;
}

const RectangleSkeletonLoader: React.FC<RectangleSkeletonLoaderProps> = ({
  className = "h-12 w-16 rounded-lg bg-gray-300"
}) => {
  return (
    <div className={`block animate-pulse ${className}`}>
    </div>
  );
};

export default RectangleSkeletonLoader; 