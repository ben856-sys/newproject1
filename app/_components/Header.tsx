"use client"
import { Button } from '@/components/ui/button'
import { SignInButton, UserButton, useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

const menuOptions = [
  {
    name: 'Home',
    path: '/'
  },
  {
    name: 'Pricing',
    path: '/pricing'
  },
  {
    name: 'Contact us',
    path: '/contact-us'
  }
]

function Header() {

  const { user } =useUser();
  const path = usePathname();
  
  return (
    <div className='flex justify-between items-center p-4'>
      {/* logo*/} 
      
      <div className='flex gap-2 items-center'>
      <img src='/logo.svg' alt='logo' width={30} height={30} />
      <h2 className='font-bold text-2xl'>AI Trip Planner</h2>
      </div>
      {/* menu option */}
      
      <div className='flex gap-8 items-center'>
        {menuOptions.map((menu,index)=>(
          <Link key={index} href={menu.path} className='text-lg hover:scale-105 transition-all hover:text-primary'>
            {menu.name}
          </Link>
        ))}

      </div>

      {/* get starred button*/}
      <div className='flex gap- items-center'>
      {!user ? <SignInButton mode='modal'>
            <Button>Get started</Button>
      </SignInButton> :
            path=='/create-new-trip'?
            <Link href={'/my-trips'}>
              <Button> My Trips</Button>
            </Link>
            :<Link href={'/create-new-trip'}>
              <Button> Create New trip</Button>
            </Link>
          }
          <UserButton/>
          </div>
    </div>
  )
}

export default Header
