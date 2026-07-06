import React, { useEffect, useState } from 'react'
import { Trip } from '../page'
import Image from 'next/image'
import { ArrowBigLeftIcon } from 'lucide-react'
import Link from 'next/link'
import axios from 'axios'

const FALLBACK_IMAGE = '/placeholder.jpg'

const getValidImageUrl = (url?: string) => {
    const value = url?.trim();

    if(!value || value.toLowerCase() === 'string') return FALLBACK_IMAGE;

    return value;
}

const CITY_COVER_QUERIES = [
    'city skyline famous landmark travel',
    'historic old town landmark travel',
    'downtown city view tourist attraction',
    'best scenic viewpoint travel',
    'popular tourist place city travel',
    'cultural landmark city travel',
    'waterfront city view travel',
    'main square city landmark travel',
]

const buildQuery = (...values: Array<string | undefined>) =>
    values.map((value) => value?.trim()).filter(Boolean).join(' ');

const getSavedTripImageUrl = (trip: Trip, imageIndex: number) => {
    const placeImages = trip?.tripDetail?.itinerary
        ?.flatMap((day) => day.activities ?? [])
        ?.map((activity) => activity.place_image_url)
        ?.filter(Boolean) ?? [];
    const hotelImages = trip?.tripDetail?.hotels
        ?.map((hotel) => hotel.hotel_image_url)
        ?.filter(Boolean) ?? [];
    const images = [...placeImages, ...hotelImages];

    return getValidImageUrl(images[imageIndex % Math.max(images.length, 1)]);
}

const getSavedTripPhotoQuery = (trip: Trip, imageIndex: number) => {
    const destination = trip?.tripDetail?.destination?.trim();
    const activities = trip?.tripDetail?.itinerary?.flatMap((day) => day.activities ?? []) ?? [];
    const hotels = trip?.tripDetail?.hotels ?? [];
    const exactItems = [
        ...activities.map((activity) => buildQuery(activity.place_name, activity.place_address, destination)),
        ...hotels.map((hotel) => buildQuery(hotel.hotel_name, hotel.hotel_address, destination)),
    ].filter(Boolean);

    if(exactItems.length > 0) {
        return exactItems[imageIndex % exactItems.length];
    }

    if(!destination) {
        return '';
    }

    return `${destination} ${CITY_COVER_QUERIES[imageIndex % CITY_COVER_QUERIES.length]}`;
}

type Props={
    trip:Trip,
    imageIndex: number,
    priority?: boolean
}

function MyTripCardItem({trip, imageIndex, priority = false}:Props) {
          const [photoUrl,setPhotoUrl]=useState<string>(() => getSavedTripImageUrl(trip, imageIndex));
      
              useEffect(() => {
  if (!trip) return;
  let isMounted = true;

  setPhotoUrl(getSavedTripImageUrl(trip, imageIndex));

  const GetGooglePlaceDetail=async()=>{
      const placeName = getSavedTripPhotoQuery(trip, imageIndex);
      if(!placeName) return;

      try {
          const result=await axios.post('/api/google-place-detail',{
              placeName,
              photoIndex: 0
          });
          if(!isMounted || result?.data?.error){
              return;
          }
          if(result?.data?.photoUrl){
              setPhotoUrl(result.data.photoUrl);
          }
      } catch {
          if(isMounted) {
              setPhotoUrl(getSavedTripImageUrl(trip, imageIndex));
          }
      }
  }

  GetGooglePlaceDetail();

  return () => {
      isMounted = false;
  };
}, [trip, imageIndex]);

  return (
    <Link href={'/view-trips/'+trip?.tripId} className='p-5 shadow rounded-2xl'>
                        <Image src={photoUrl} alt={trip.tripId} width={400} height={400}
                        className='rounded-xl object-cover w-full h-[270px]'
                        unoptimized
                        priority={priority}
                        onError={() => setPhotoUrl(FALLBACK_IMAGE)}
                        />
                        <h2 className='flex gap-2 font-semibold text-xl mt-5 '>{trip?.tripDetail?.origin}<ArrowBigLeftIcon/>{trip?.tripDetail?.destination}</h2>
                        <h2 className='mt-2 text-gray-500'>{trip?.tripDetail?.duration} Trip with {trip?.tripDetail?.budget} Budget</h2>
                    </Link> 
  )
}

export default MyTripCardItem
