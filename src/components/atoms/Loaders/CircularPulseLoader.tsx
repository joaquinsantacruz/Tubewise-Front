import React from 'react'

interface props{
    width: number | string;
    height: number | string;
}

const CircularPulseLoader: React.FC<props> = ({width, height}) => {
     return (
        <>
            <div className="flex items-center w-full animate-pulse gap-3">
                <div 
                    className="bg-gray-400/50 rounded-full shrink-0 animate-pulse"
                    style={{ width: typeof width === 'number' ? `${width}px` : width, height: typeof height === 'number' ? `${height}px` : height }}
                ></div>
            </div>
        </>
     )
}

export default CircularPulseLoader