"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import Header from './_components/Header';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useUser } from '@clerk/nextjs';
import { tripContextType, TripDetailContext } from '@/context/TripDetailContext';
import { TripInfo } from './create-new-trip/_components/ChatBox';
import { Id } from '@/convex/_generated/dataModel';



interface UserDetail {
  _id: Id<"UserTable">;   // ← Convex document ID
  name: string;
  email: string;
  picture?: string;
}


export const UserDetailContext = createContext<{
  userDetail: UserDetail | null;
  setUserDetail: React.Dispatch<React.SetStateAction<UserDetail | null>>;
}>({
  userDetail: null,
  setUserDetail: () => {},
});




function Provider( { 
  children,
}: Readonly<{
  children: React.ReactNode;
}>){
 

  const createUser = useMutation(api.user.CreateNewUser);
  const [userDetail, setUserDetail] = useState<any>();
  const[tripDetailInfo, setTripDetailInfo] = useState<TripInfo | null>(null);
  const {user}= useUser();

  useEffect(() => {
    const createNewUser = async () =>{
      if(user){
        // save new user if not exist in local storage
        const result = await createUser({
          
          email: user?.primaryEmailAddress?.emailAddress??"",
          imageUrl: user?.imageUrl,
          name: user?.fullName ?? ''
         });
         setUserDetail(result);
      }
    }

    createNewUser();
  }, [createUser, user])

  const contextValue = useMemo(() => ({
    userDetail,
    setUserDetail,
  }), [userDetail]);

      return (
        <UserDetailContext.Provider value={{userDetail,setUserDetail}}>
      <TripDetailContext.Provider value={{tripDetailInfo, setTripDetailInfo}}>  
      <div>
          <Header/>
           {children}</div>
           </TripDetailContext.Provider>
      </UserDetailContext.Provider>
  )
}

export default Provider

export const useUserDetail = () => {
  return useContext(UserDetailContext);
}

export const useTripDetail = (): tripContextType  | undefined=> {
  return useContext(TripDetailContext);
}