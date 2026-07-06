"use client"
import { Button } from '@/components/ui/button'
import { Clock, ExternalLink, Ticket } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { Activity } from './ChatBox'
import axios from 'axios'

const FALLBACK_IMAGE = '/placeholder.jpg'

const getValidImageUrl = (url?: string) => {
    const value = url?.trim();

    if(!value || value.toLowerCase() === 'string') return FALLBACK_IMAGE;

    return value;
}

type Props={
    activity:Activity,
    destination?: string,
    photoIndex?: number
}
function PlaceCardItem({activity, destination, photoIndex = 0}:Props) {
          const [photoUrl,setPhotoUrl]=useState<string>(() => getValidImageUrl(activity?.place_image_url));
  
          useEffect(()=>{
              setPhotoUrl(getValidImageUrl(activity?.place_image_url));
              activity && GetGooglePlaceDetail();
          },[activity, destination, photoIndex])
  
          const GetGooglePlaceDetail=async()=>{
          try {
              const placeName = [
                  activity?.place_name,
                  activity?.place_address,
                  destination,
              ].filter(Boolean).join(' ');
              const result=await axios.post('/api/google-place-detail',{
                  placeName,
                  photoIndex
              });
              if(result?.data?.error){
                  return;
              }
              if(result?.data?.photoUrl){
                  setPhotoUrl(result.data.photoUrl);
              }
          } catch {
              setPhotoUrl((current) => current || getValidImageUrl(activity?.place_image_url));
          }
      }
  return (
    <div >
            <Image src={photoUrl} width={400} height={200} alt={activity.place_name}
            className='object-cover rounded-xl w-full h-[200px]'
            unoptimized
            onError={() => setPhotoUrl(FALLBACK_IMAGE)}
            />
            <h2 className='font-semibold text-lg'>{activity?.place_name}</h2>
            <p className='text-gray-500 line-clamp-2'>{activity?.place_details}</p>
            <h2 className='flex gap-2 text-blue-500 line-clamp-1'><Ticket />{activity?.ticket_pricing}</h2>
            <p className='flex text-orange-400 gap-2 line-clamp-1'><Clock />{activity?.best_time_to_visit}</p>
            <Link href={'https://www.google.com/maps/search/?api=1&query='+activity?.place_name} target='_blank'>
            <Button size={'sm'} variant={'outline'} className='w-full mt-2'>View <ExternalLink /></Button>
            </Link>
        </div>
  )
}

export default PlaceCardItem
