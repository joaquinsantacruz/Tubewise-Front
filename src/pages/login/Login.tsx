import React from 'react'
import GoogleLogin from '../../components/molecules/GoogleLogin'
import FormLogin from '../../components/organisms/FormLogin'
import { Link } from 'react-router-dom'

const Login: React.FC = () => {
  return (
    <section className="relative w-full min-h-screen bg-[#4587FF] overflow-hidden flex">
      {/* fondo ilustración */}
      <div className="w-full h-full fixed top-0 left-0 bg-[url('./assets/bg/background.png')] 2xl:bg-size-[1400px] bg-no-repeat bg-cover bg-bottom-left z-0" />


      {/* login panel */}
      <div
        className="
      bg-white rounded-[30px] shadow-lg max-w-[420px] w-full flex flex-col items-center px-10 py-16

      lg:absolute lg:top-1/2 lg:right-16 lg:-translate-y-1/2

      max-lg:relative max-lg:top-0 max-lg:translate-y-0 max-lg:mx-auto max-[460px]:!mx-3 max-lg:my-10
    "
      >


        {/* logo */}

        <div className='mb-6 max-sm:mb-0'>
          <img className='h-[35px] max-sm:h-[30px]' src="/Logo.png" alt="tubewise logo" />
        </div>

        {/* text */}

        <div className='mt-10 mb-6 text-center'>
          <h1 className='text-[26px] max-sm:text-[23px] mb-[13px] inter-semibold'>Sign In</h1>
          <p className='text-[14px] max-sm:text-xs max-sm:w-[230px] w-[300px]'>Welcome back! Log in to manage your videos and ideas with ease.</p>
        </div>

        {/* button google */}


        <GoogleLogin />


        {/* Separador */}

        <div className='relative w-full my-7 opacity-50 flex items-center justify-center'>
          <span className='w-full absolute h-[2px] bg-gray-400/40 block'></span>
          <p className='px-4 text-[11px] bg-white z-10'>OR</p>
        </div>


        <div className='w-full'>
          <FormLogin />
        </div>

        {/* New user link */}
        <div className='mt-6 text-center text-sm'>
          New user?&nbsp;
          <Link
            to="/register"
            className="text-red-500 hover:underline transition-all text-sm"
          >
            Create account
          </Link>
        </div>

      </div>
    </section>
  )
}


export default Login