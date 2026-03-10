import React from 'react'

interface props{
    width: number | string;
    height: number | string;
}

const CircularLoader: React.FC<props> = ({width, height}) => {
     return (
        <>
            <div className="flex items-center w-full animate-pulse gap-3">
                <div className={`w-${width} h-${height} bg-gray-400/50 rounded-full shrink-0`}></div>
            </div>
        </>
     )
}

export default CircularLoader