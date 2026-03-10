import React from 'react'

interface props {
    children: React.ReactNode
}

const ErrorMessage: React.FC<props> = ({children}) => {
  return (
   <p className="inter text-red-500 text-sm">{children}</p>
  )
}

export default ErrorMessage