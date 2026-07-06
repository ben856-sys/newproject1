"use client"
import React, { useState, useEffect } from 'react'
import { Timeline } from "@/components/ui/timeline";
import Image from 'next/image'
import { ArrowLeft, Clock, ExternalLink, Star, Ticket, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import HotelCardItem from './HotelCardItem';
import PlaceCardItem from './PlaceCardItem';
import { useTripDetail } from '@/app/provider';
import { TripInfo } from './ChatBox';

function Itinerary() {
  //@ts-ignore
  const { tripDetailInfo, setTripDetailInfo } = useTripDetail();
  const [tripData, setTripData] = useState<TripInfo | null>(null);

  useEffect(() => {
    tripDetailInfo && setTripData(tripDetailInfo)
  }, [tripDetailInfo])

  const data = tripData ? [
    {
      title: "Hotels",
      content: (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {tripData?.hotels.map((hotel, index) => (
            <HotelCardItem key={hotel.hotel_name} hotel={hotel} destination={tripData.destination} photoIndex={index} />
          ))}
        </div>
      ),
    },
    ...tripData?.itinerary.map((dayData) => ({
      title: `Day ${dayData.day}`,
      content: (
        <div>
          <p>Best Time : {dayData.best_time_to_visit_day}</p>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {dayData?.activities.map((activity, index) => (
              <PlaceCardItem
                key={`${dayData.day}-${activity.place_name}`}
                activity={activity}
                destination={tripData.destination}
                photoIndex={(dayData.day - 1) * 2 + index}
              />
            ))}
          </div>
        </div>
      )
    }))
  ] : [];

  return (
    <div className="relative w-full h-[83vh] overflow-auto">
      {tripData ? <Timeline data={data} tripData={tripData} />
      :
      <div>
        <h2 className='flex gap-2 text-3xl text-white left-20 items-center absolute bottom-20'><ArrowLeft/> Getting to know you to build perfect trip here... </h2>

      <Image src={'/travel.jpg'}alt='travel'width={'800'}
      height={'800'}
      priority
      className='w-full h-full object-cover rounded-3xl'
      />
      </div>
}
    </div>
  );
}

export default Itinerary
