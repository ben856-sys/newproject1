"use client"
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import { Hotel } from './ChatBox'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Star, Wallet } from 'lucide-react'
import axios from 'axios'

const FALLBACK_IMAGE = '/placeholder.jpg'

const getValidImageUrl = (url?: string) => {
    const value = url?.trim();

    if(!value || value.toLowerCase() === 'string') return FALLBACK_IMAGE;

    return value;
}

type Props={
    hotel:Hotel,
    destination?: string,
    photoIndex?: number
}

function HotelCardItem({hotel, destination, photoIndex = 0}:Props) {

        const [photoUrl,setPhotoUrl]=useState<string>(() => getValidImageUrl(hotel?.hotel_image_url));

        useEffect(()=>{
            setPhotoUrl(getValidImageUrl(hotel?.hotel_image_url));
            hotel&&GetGooglePlaceDetail();
        },[hotel, destination, photoIndex])

        const GetGooglePlaceDetail=async()=>{
        try {
            const placeName = [
                hotel?.hotel_name,
                hotel?.hotel_address,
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
            setPhotoUrl((current) => current || getValidImageUrl(hotel?.hotel_image_url));
        }
    }


  return (
    <div  className='flex flex-col gap-1'>
                    <Image src={photoUrl} alt={hotel?.hotel_name ?? 'Hotel image'} width={400} height={200}
                    className='rounded-xl shadow object-cover mb-2 w-full h-50'
                    unoptimized
                    onError={() => setPhotoUrl(FALLBACK_IMAGE)}
                    />
                    <h2 className='font-semibold text-lg'>{hotel?.hotel_name}</h2>
                    <h2 className='text-gray-500'>{hotel?.hotel_address}</h2>
                    <div className='flex justify-between items-center'>
                        <p className='flex gap-2 text-green-500'> <Wallet />{hotel.price_per_night}</p>
                        <p className='text-yellow-500 flex gap-2' ><Star />{hotel.rating}</p>
                    </div>
                    <Link href={'https://www.google.com/maps/search/?api=1&query='+hotel?.hotel_name} target='_blank'>
    
                    <Button variant={'outline'} className='mt-1 w-full'>View</Button>
                    </Link>
                    {/*<p className='line-clamp-2 text-gray-500'>{hotel?.description}</p>*/}
                </div>
  )
}

export default HotelCardItem
