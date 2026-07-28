import React from 'react'
import ChatBox from './_components/ChatBox'
import Itinerary from './_components/Itinerary'

function createNewTrip () {
  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-5 p-10'>
        <div>
            <React.Suspense fallback={<div className='p-6 text-gray-500'>Loading trip planner…</div>}>
                <ChatBox/>
            </React.Suspense>
        </div>
        <div className='col-span-2' >
            <Itinerary/>
        </div>
    </div>
  )
}

export default createNewTrip
