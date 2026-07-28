"use client"

import { Button } from '@/components/ui/button'
import { HeroVideoDialog } from '@/components/ui/hero-video-dialog'
import { Textarea } from '@/components/ui/textarea'
import { useUser } from '@clerk/nextjs'
import { ArrowDown, Globe2, Landmark, Plane, Send, Sunrise } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export const suggestions = [
  { title: 'Create a new trip', icon: <Globe2 className='text-blue-400 h-5 w-5' /> },
  { title: 'Inspire me where to go', icon: <Plane className='text-green-500 h-5 w-5' /> },
  { title: 'Discover hidden gems', icon: <Landmark className='text-orange-500 h-5 w-5' /> },
  { title: 'Adventure destination', icon: <Sunrise className='text-yellow-400 h-5 w-5' /> },
]

function Hero() {
  const { user } = useUser()
  const router = useRouter()
  const [prompt, setPrompt] = useState('')

  const startPlanning = (selectedPrompt?: string) => {
    if (!user) {
      router.push('/sign-in')
      return
    }

    const tripPrompt = (selectedPrompt ?? prompt).trim()
    const query = tripPrompt ? `?prompt=${encodeURIComponent(tripPrompt)}` : ''
    router.push(`/create-new-trip${query}`)
  }

  return (
    <div className='mt-24 flex justify-center'>
      <div className='max-w-3xl w-full text-center space-y-6'>
        <h1 className='text-xl md:text-5xl font-bold'>
          Hey, I&apos;m your personal <span className='text-primary'>Trip Planner</span>
        </h1>
        <p className='text-lg'>Tell me what you want, and I&apos;ll handle the rest: flights, hotels, and a complete trip plan.</p>

        <div className='border rounded-2xl p-4 relative'>
          <Textarea
            placeholder='Create a trip to Delhi from Banaras'
            className='w-full h-28 bg-transparent border-none focus-visible:ring-0 shadow-none resize-none'
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <Button size='icon' className='absolute bottom-6 right-6' onClick={() => startPlanning()} aria-label='Start planning'>
            <Send className='h-4 w-4' />
          </Button>
        </div>

        <div className='flex flex-wrap justify-center gap-3'>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.title}
              type='button'
              onClick={() => startPlanning(suggestion.title)}
              className='flex items-center gap-2 border rounded-full p-2 cursor-pointer hover:bg-primary hover:text-white'
            >
              {suggestion.icon}
              <span className='text-sm'>{suggestion.title}</span>
            </button>
          ))}
        </div>

        <div className='flex items-center justify-center flex-col'>
          <h2 className='my-7 mt-14 flex gap-2 text-center'>Not sure where to start? <strong>See how it works</strong><ArrowDown /></h2>
          <HeroVideoDialog
            className='block dark:hidden'
            animationStyle='from-center'
            videoSrc='https://www.example.com/dummy-video'
            thumbnailSrc='https://mma.prnewswire.com/media/2401528/1_MindtripProduct.jpg?p=facebook'
            thumbnailAlt='Trip planner overview'
          />
        </div>
      </div>
    </div>
  )
}

export default Hero
