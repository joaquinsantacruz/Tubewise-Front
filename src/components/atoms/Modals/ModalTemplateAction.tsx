import React, { type ReactNode } from 'react'
import { X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Transition } from '@headlessui/react';

interface props{
  title: string;
  children: ReactNode;
  onClose: () => void;
  width?: string
}

const ModalTemplateAction: React.FC<props> = ({title, children, onClose, width = 'max-w-[500px]'}) => {
  const [show, setShow] = useState<boolean>(false)

  useEffect(() => {
    setShow(true)
  },[])
  return (
    <>
     <Transition
      as={Fragment}
      show={show}
      enter="transition ease-out duration-300"
      enterFrom="opacity-0 translate-y-3"
      enterTo="opacity-100 translate-y-0"
      leave="transition ease-in duration-200"
      leaveFrom="opacity-100 translate-y-0"
      leaveTo="opacity-0 translate-y-3">
    <div className='bg-black/10 flex items-center z-50 justify-center w-full h-screen fixed top-0 left-0'>
        <div className={`bg-white ${width} w-full rounded-2xl p-5`}>
            <div onClick={onClose} className='w-full flex items-center justify-between'>
                <p className='inter-semibold text-xl'>{title}</p>
                 <X className='cursor-pointer' strokeWidth={1.5} size={22} />
            </div>
            <div>
                {children}
            </div>
        </div>
    </div>    
    </Transition>
    </>
  )
}

export default ModalTemplateAction