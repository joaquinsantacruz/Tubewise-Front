import React from 'react'

const ChannelSelectorLoader: React.FC = () => {
     return (
        <>
            <div className="flex items-center w-full animate-pulse gap-3">
                <div className="w-6 h-6 bg-gray-400/50 rounded-full shrink-0"></div>
                <div className="h-3 w-full max-w-[120px] bg-gray-400/50 rounded-md shrink-0"></div>
            </div>
     

        </>
     )
}

export default ChannelSelectorLoader