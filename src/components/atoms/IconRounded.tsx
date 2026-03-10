import React from 'react'

interface IconInfo {
    img: string
}

const IconRounded: React.FC<IconInfo> = ({img}) => {
    return (
        <div className='border bg-white rounded-full border-[#D1D1D1]  flex items-center justify-center h-10 w-10'>
            <div className='h-4.5 w-4.5'>
                <img className='w-full h-full object-contain' src={img} alt="" />
            </div>
        </div>
    )
}

export default IconRounded