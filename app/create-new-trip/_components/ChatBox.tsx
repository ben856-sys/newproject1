'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader, Send } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useRouter, useSearchParams } from 'next/navigation'
import EmptyBoxState from './EmptyBoxState'
import GroupSizeUi from './GroupSizeUi'
import BudgetUi from './BudgetUi'
import SelectDaysUi from './SelectDaysUi'
import FinalUi from './FinalUi'
import { useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { useTripDetail, useUserDetail } from '@/app/provider'
import type { Id } from '@/convex/_generated/dataModel'


type Message={ 
  role:string,
  content:string,
  ui? :string,
}
export type TripInfo={
  budget:string,
  destination:string,
  duration:string,
  group_size:string,
  origin:string,
  hotels:Hotel[],
  itinerary:Itinerary[]

}

 export type Hotel= {
      hotel_name: string;
      hotel_address: string;
      price_per_night: string;
      hotel_image_url: string;
      geo_coordinates: {
        latitude: number;
        longitude: number;
      };
      rating: number;
      description: string;

    };
 export type Activity = {
      place_name: string;
      place_details: string;
      place_image_url: string;
      geo_coordinates:{
         latitude: number;
        longitude: number;
      };
      place_address: string;
      ticket_pricing: string;
      time_travel_each_location:string;
      best_time_to_visit: string;
    };
type Itinerary = {
     day: number;
     day_plan: string;
     best_time_to_visit_day: string;
     activities: Activity[];
}; 

type UserDetail = Id<'UserTable'> | { _id: Id<'UserTable'> } | null;

const getUserId = (userDetail: UserDetail) => {
  if(!userDetail) return null;

  return typeof userDetail === 'string' ? userDetail : userDetail._id;
}

const normalizeUi = (ui?:string) => {
  const value = ui?.trim().toLowerCase().replace(/[\s_-]/g, '') ?? '';

  if(value === 'none' || value === 'no' || value === 'null') return '';
  if(value === 'budget') return 'budget';
  if(value === 'groupsize') return 'groupSize';
  if(value === 'tripduration' || value === 'days' || value === 'selectdays') return 'tripDuration';
  if(value === 'final' || value === 'finalui' || value === 'viewtrip' || value === 'tripplan') return 'final';

  return '';
}

const shouldHideUi = (resp?:string) => {
  const text = resp?.toLowerCase() ?? '';

  return (
    text.includes('starting location') ||
    text.includes('source') ||
    text.includes('where are you starting') ||
    text.includes('where will you start') ||
    text.includes('where are you traveling from') ||
    text.includes('from where')
  );
}

const getAxiosErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (data?.resp || data?.details || data?.error) {
      return data.resp || data.details || data.error;
    }

    if (error.response?.status === 429) {
      return 'No free credit remaining';
    }

    return error.message;
  }

  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function ChatBox() {

  const[messages, setMessages]=useState<Message[]>([]);
  const[userInput, setUserInput]=useState<string>();
  const[loading, setLoading]=useState(false);
  const[isFinal,setIsFinal]=useState(false);
  const [savedTripId, setSavedTripId] = useState<string | null>(null);
  const isSendingRef = useRef(false);
  const finalTripRequestedRef = useRef(false);
  const initialPromptSentRef = useRef(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const saveTripDetail=useMutation(api.tripDetail.CreateTripDetail)
  const {userDetail}=useUserDetail();
  //@ts-ignore
  const{tripDetailInfo, setTripDetailInfo}=useTripDetail();

  const generateAndSaveTrip = async (conversation: Message[]) => {
    if(finalTripRequestedRef.current) return;
    finalTripRequestedRef.current = true;

    let result;
    try {
      result = await axios.post('/api/aimodel',{
        messages: conversation,
        isFinal: true
      });
    } catch (error) {
      const errorMessage = getAxiosErrorMessage(error);
      if (axios.isAxiosError(error)) {
        console.warn('Trip not saved: final trip generation failed.', error.response?.data ?? error.message);
      } else {
        console.warn('Trip not saved: final trip generation failed.', error);
      }
      setMessages((prev: Message[]) => [
        ...prev,
        {
          role: 'assistant',
          content: errorMessage,
          ui: '',
        },
      ]);
      finalTripRequestedRef.current = false;
      return;
    }

    const tripPlan = result?.data?.trip_plan;
    const uid = getUserId(userDetail as UserDetail);
    if(!uid) {
      console.warn('Trip not saved: missing Convex user id.');
      setMessages((prev: Message[]) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Please wait a moment for your account to finish loading, then try again.',
          ui: '',
        },
      ]);
      finalTripRequestedRef.current = false;
      return;
    }
    if(!tripPlan) {
      console.warn('Trip not saved: missing generated trip_plan.', result?.data);
      finalTripRequestedRef.current = false;
      return;
    }

    setTripDetailInfo(result?.data?.trip_plan);
    const tripId = crypto.randomUUID();

    try {
      await saveTripDetail({
        tripId,
        tripDetail:tripPlan,
        uid
      });
      setSavedTripId(tripId);
    } catch (error) {
      console.warn('Trip not saved to Convex.', error);
      setMessages((prev: Message[]) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Your itinerary was generated, but it could not be saved. Please check your Convex connection and try again.',
          ui: '',
        },
      ]);
      finalTripRequestedRef.current = false;
    }
  }

  const onSend= async (selectedInput?:string)=>{
    if(isSendingRef.current) return;
    const input = selectedInput ?? userInput;
    if(!input?.trim()) return;

    isSendingRef.current = true;
    setLoading(true);

    try {
      setUserInput('');
      const newMessage:Message={
        role:'user',
        content:input
      }
      setMessages((prev:Message[])=>[...prev, newMessage]);


      let result;
      try {
        result=await axios.post('/api/aimodel',{
          messages:[...messages, newMessage],
          isFinal: isFinal
        });
      } catch (error) {
        const errorMessage = getAxiosErrorMessage(error);
        console.warn('AI response failed.', axios.isAxiosError(error) ? error.response?.data ?? error.message : error);
        setMessages((prev:Message[])=>[
          ...prev,
          {
            role:'assistant',
            content:errorMessage,
            ui:''
          }
        ]);
        return;
      }
      const normalizedUi = normalizeUi(result?.data?.ui);
      const assistantMessage: Message = {
        role:'assistant',
        content:result?.data?.resp,
        ui:normalizedUi !== 'final' && shouldHideUi(result?.data?.resp) ? '' : normalizedUi
      }
      setMessages((prev:Message[])=>[...prev, assistantMessage]);

      if(assistantMessage.ui === 'final'){
        setIsFinal(true);
        await generateAndSaveTrip([...messages, newMessage, assistantMessage]);
      }
    } finally {
      isSendingRef.current = false;
      setLoading(false);
    } 
  }

  useEffect(() => {
    const initialPrompt = searchParams.get('prompt')?.trim();
    if (initialPrompt && !initialPromptSentRef.current) {
      initialPromptSentRef.current = true;
      void onSend(initialPrompt);
    }
  }, [searchParams]);

  const RenderGenerativeUi=(ui:string, isLatestMessage:boolean)=>{
    if(!isLatestMessage) return null;

    const generativeUi = normalizeUi(ui);

    if(generativeUi=='budget')
    {
        return <BudgetUi onSelectedOption={(v:string)=>onSend(v)}/>


    }else if(generativeUi=='groupSize'){
        return <GroupSizeUi onSelectedOption={(v:string)=>onSend(v)}/>
    }else if(generativeUi=='tripDuration'){
        return <SelectDaysUi onSelectedOption={(v:string)=>onSend(v)}/>
    }else if(generativeUi=='final'){
        return <FinalUi  viewTrip={() => {
          if (savedTripId) router.push(`/view-trips/${savedTripId}`);
        }}
        disable={!savedTripId}
        />
    }
    return null
  }
  return (
    <div className='h-[85vh] flex flex-col  shadow rounded-2xl ' >
        {messages.length===0 && 
        <EmptyBoxState onSelectOption={(v:string) => onSend(v)}/>
        }
        {/*display messages */}
        <section className='flex-1 overflow-y-auto p-4'>
          {messages.map((message:Message, index)=>(
              message.role==='user' ? 
              <div className='flex justify-end mt-2' key={index}>
            <div className='max-w-lg bg-primary text-white px-4 py-2 rounded-lg'>
             {message.content}
            </div>
          </div>:
          <div className='flex justify-start mt-2' key={index}>
            <div className='max-w-lg bg-gray-100 text-black px-4 py-2 rounded-lg'>
              {message.content}
              {RenderGenerativeUi(message.ui??'', index === messages.length - 1)}
            </div>
          </div>
            ))}
            {loading && <div className='flex justify-start mt-2' >
            <div className='max-w-lg bg-gray-100 text-black px-4 py-2 rounded-lg'>
              <Loader className='animate-spin '/>
            </div>
          </div>}
        </section>
       {/*user input*/}
            <section>
              <div className='border rounded-2xl  relative'>
                  <Textarea placeholder='Start typing...'
                  className='w-full h-28 bg-transparent border-none focus-visible:ring-0 shadow-none resize-none'
                  onChange={(event)=>setUserInput(event.target.value??'')}
                  value={userInput}
                  />
                  <Button size={'icon'} className='absolute bottom-6 right-6' onClick={()=>onSend()}>
                       <Send className='h-4 w-4'/>
                  </Button>
            </div>

            </section>
    </div>
  )
}

export default ChatBox







