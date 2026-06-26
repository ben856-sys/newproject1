"use client"
import { useTripDetail, useUserDetail } from '@/app/provider';
import { api } from '@/convex/_generated/api';
import { Doc } from '@/convex/_generated/dataModel';
import { useConvex } from 'convex/react';
import { useParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import Itinerary from '@/app/create-new-trip/_components/Itinerary';



function ViewTrip() {

    const {tripid}=useParams();
    const {userDetail,setUserDetail}=useUserDetail();
    const convex=useConvex();
    const[tripData,setTripData]=useState<Doc<"TripDetailTable"> | null>(null);
    //@ts-ignore
    const { tripDetailInfo, setTripDetailInfo } = useTripDetail();
    
     useEffect(() => {
    if (userDetail?._id && tripid) {
      GetTrip();
    }
  }, [userDetail, tripid]);
   const GetTrip = async () => {
  
  if (!userDetail?._id) return;

  const result = await convex.query(api.tripDetail.GetTripById, {
    uid: userDetail._id,        
    tripid: tripid + ''
  });
  setTripData(result);
  setTripDetailInfo(result?.tripDetail);
};
  return (
    <div>
        <Itinerary/>
    </div>
  )
}

export default ViewTrip
