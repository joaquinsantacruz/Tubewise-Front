import React from 'react'
import { Outlet } from 'react-router-dom'

const authLayout: React.FC = () => {
  return (
      <>
        <header></header>
        <main className='w-full'><Outlet /></main>
        <footer></footer>
      </>
  )
}

export default authLayout