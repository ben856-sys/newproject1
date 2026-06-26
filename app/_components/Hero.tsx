"use client"
import { Button } from '@/components/ui/button'
import { HeroVideoDialog } from '@/components/ui/hero-video-dialog'
import { Textarea } from '@/components/ui/textarea'
import { useUser } from '@clerk/nextjs'
import { ArrowDown, Globe2, Landmark, Plane, Send, Sunrise } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation' 
import React from 'react'


export const suggestions=[
  {
    title:'create new Trip',
    icon:<Globe2 className='text-blue-400 h-5 w-5'/>
  },{
    title:'Inspire me where to go',
    icon:<Plane className='text-green-500 h-5 w-5'/>
  },{
    title:'Discover hidden gems',
    icon:<Landmark className='text-orange-500 h-5 w-5'/>
  },{
    title:'Adventure Destination',
    icon:<Sunrise className='text-yellow-400 h-5 w-5'/>
  }
]



function Hero() {
    const { user } = useUser();
    const router=useRouter();
     const handleClick = () => {
    router.push('/trips')                        // ✅ works same as before
  }
    const onSend=()=>{
      if(!user)
      {
        router.push('/sigh-in')
        return;
      }
      //navigation to create trip planner web page
      router.push('/create-new-trip')
    }

  return (
    <div className='mt-24 flex justify-center'>
      {/*content*/}
        <div className='max-w-3xl w-full text-center space-y-6'>
          <h1 className='text-xl md:text-5xl font-bold'>Hey, I'm your personal <span className='text-primary'>Trip Planner</span></h1>
          <p className='text-lg'>Tell me what you want, and I'll handel the rest: Flights, Hotels, trip Planner - all in seconds.</p>     
        

            {/*input box*/} 
            <div>
              <div className='border rounded-2xl p-4 relative'>
                  <Textarea placeholder='create a trip for Delhi from Banaras'
                  className='w-full h-28 bg-transparent border-none focus-visible:ring-0 shadow-none resize-none'
                  />
                  <Button size={'icon'} className='absolute bottom-6 right-6' onClick={()=>onSend()}>
                       <Send className='h-4 w-4'/>
                  </Button>
            </div>
              </div>
    

      {/*suggestion list*/}
      <div className='flex gap-5'>
        {suggestions.map((suggestion,index)=>(
          <div key={index} className='flex items-center gap-2 border
           rounded-full p-2 cursor-pointer hover:bg-primary hover:text-white'>
            {suggestion.icon}
            <h2 className='text-sm'>{suggestion.title}</h2>
            </div>
        ))}
      </div>
      <div className='flex items-center justify-center flex-col'>
      <h2 className='my-7 mt-14 flex gap-2 text-center'>Not Sure Where To Start?<strong>See How It Works</strong><ArrowDown/></h2>



      {/*video section*/}
      <HeroVideoDialog
  className="block dark:hidden"
  animationStyle="from-center"
  videoSrc="https://www.example.com/dummy-video"
  thumbnailSrc="https://mma.prnewswire.com/media/2401528/1_MindtripProduct.jpg?p=facebook"
  thumbnailAlt="Dummy Video Thumbnail"
/>
</div>
      </div>
    </div>
  )
}

export default Hero
