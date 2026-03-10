import React from 'react'

interface IconInfo {
    img: string,
    focus?: boolean
}

const IconRounded: React.FC<IconInfo> = ({img, focus}) => {
    return (
        <div  className={` select-none relative border rounded-full cursor-pointer ${
              focus ? "border-[#FF3F28]" : "border-[#D1D1D1]"
            }  bg-white flex items-center justify-center h-10 w-10`}>
            <div className='h-4.5 w-4.5'>
                <img className='w-full h-full object-contain' src={img} alt="" />
            </div>
        </div>
    )
}

export default IconRounded