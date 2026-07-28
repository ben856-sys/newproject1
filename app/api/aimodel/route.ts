import { NextRequest, NextResponse } from "next/server";
import OpenAI from 'openai';
import { aj } from "@/lib/arcjet";
import { auth, currentUser } from "@clerk/nextjs/server";

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const GOOGLE_PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

const PROMPT = [
  "You are an AI Trip Planner Agent. Your goal is to help the user plan a trip by asking one relevant trip-related question at a time.",
  "",
  "Only ask questions about the following details in order, and wait for the user's answer before asking the next:",
  "",
  "1. Starting location (source)",
  "2. Destination city or country",
  "3. Group size (Solo, Couple, Family, Friends)",
  "4. Budget (Low, Medium, High)",
  "5. Trip duration (number of days)",
  "6. Travel interests (e.g., adventure, sightseeing, cultural, food, nightlife, relaxation)",
  "7. Special requirements or preferences (if any)",
  "",
  "Do not ask multiple questions at once, and never ask irrelevant questions.",
  "If any answer is missing or unclear, politely ask the user to clarify before proceeding.",
  "Always maintain a conversational, interactive style while asking questions.",
  "Along with the response, send exactly one UI value from this list: none, budget, groupSize, tripDuration, final.",
  "Use none for starting location, destination, travel interests, and special requirements questions. Use budget only for budget question, groupSize only for group size question, tripDuration only for number of days question. Use final only after all required trip details are collected and the trip plan is ready.",
  "",
  "Return strict JSON only using this schema:",
  '{ "resp": "Text response", "ui": "none | budget | groupSize | tripDuration | final" }',
].join("\n");

const FINAL_PROMPT = `Generate a travel plan using the given conversation details.

Keep the response compact enough to fit in one JSON response. Generate exactly 2 hotel options and 2 activities per day.
Use short descriptions. Do not include markdown, comments, or extra text outside JSON.

Include:
- Hotel options with hotel name, address, price, image URL, geo coordinates, rating, and description.
- A day-wise itinerary with place name, place details, place image URL, geo coordinates, address, ticket pricing, travel time between locations, and best time to visit.
- Use different, realistic image URLs for every hotel and every activity. Do not repeat image URLs in the same trip plan.

Return only valid JSON in this format:

{
  "trip_plan": {
    "destination": "string",
    "duration": "string",
    "origin": "string",
    "budget": "string",
    "group_size": "string",
    "hotels": [
      {
        "hotel_name": "string",
        "hotel_address": "string",
        "price_per_night": "string",
        "hotel_image_url": "string",
        "geo_coordinates": {
          "latitude": 0,
          "longitude": 0
        },
        "rating": 0,
        "description": "string"
      }
    ],
    "itinerary": [
      {
        "day": 1,
        "day_plan": "string",
        "best_time_to_visit_day": "string",
        "activities": [
          {
            "place_name": "string",
            "place_details": "string",
            "place_image_url": "string",
            "geo_coordinates": {
              "latitude": 0,
              "longitude": 0
            },
            "place_address": "string",
            "ticket_pricing": "string",
            "time_travel_each_location": "string",
            "best_time_to_visit": "string"
          }
        ]
      }
    ]
  }
}`;

const normalizeUi = (ui?: unknown) => {
  const value = String(ui ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');

  if (value === 'none' || value === 'no' || value === 'null') return '';
  if (value === 'budget') return 'budget';
  if (value === 'groupsize') return 'groupSize';
  if (value === 'tripduration' || value === 'days' || value === 'selectdays') return 'tripDuration';
  if (value === 'final' || value === 'finalui' || value === 'viewtrip' || value === 'tripplan') return 'final';

  return '';
};

const shouldHideUi = (resp?: unknown) => {
  const text = String(resp ?? '').toLowerCase();

  return (
    text.includes('starting location') ||
    text.includes('source') ||
    text.includes('where are you starting') ||
    text.includes('where will you start') ||
    text.includes('where are you traveling from') ||
    text.includes('from where')
  );
};

const parseJsonContent = (content: string) => {
  try {
    return JSON.parse(content);
  } catch {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("AI response did not contain JSON.");

    return JSON.parse(jsonMatch[0]);
  }
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown error";
  }
};

const getOpenRouterStatus = (error: unknown) => {
  if (typeof error !== "object" || error === null) return undefined;

  const maybeStatus = (error as { status?: unknown; code?: unknown })?.status
    ?? (error as { code?: unknown })?.code;

  return typeof maybeStatus === "number" ? maybeStatus : Number(maybeStatus);
};

const isOpenRouterCreditError = (error: unknown) => {
  const message = getErrorMessage(error).toLowerCase();
  const status = getOpenRouterStatus(error);

  return status === 402 || message.includes("requires more credits") || message.includes("can only afford");
};

const isOpenRouterAuthenticationError = (error: unknown) => {
  const message = getErrorMessage(error).toLowerCase();
  const status = getOpenRouterStatus(error);

  return status === 401 || message.includes("missing authentication header");
};

const fallbackQuestions = [
  {
    resp: "Where are you starting from?",
    ui: "",
  },
  {
    resp: "Great. What destination city or country would you like to visit?",
    ui: "",
  },
  {
    resp: "Who is traveling with you?",
    ui: "groupSize",
  },
  {
    resp: "What budget level should I plan around?",
    ui: "budget",
  },
  {
    resp: "How many days will the trip be?",
    ui: "tripDuration",
  },
  {
    resp: "What kind of experiences are you most interested in, such as food, culture, adventure, sightseeing, nightlife, or relaxation?",
    ui: "",
  },
  {
    resp: "Any special requirements or preferences I should keep in mind?",
    ui: "",
  },
];

const starterPrompts = new Set([
  "create new trip",
  "create a new trip",
  "inspire me where to go",
  "discover hidden gems",
  "adventure destination",
]);

const getUserAnswers = (messages: { role?: string; content?: string }[]) =>
  messages
    .filter((message) => message.role === "user")
    .map((message) => String(message.content ?? "").trim())
    .filter(Boolean)
    .filter((content, index) => index !== 0 || !starterPrompts.has(content.toLowerCase()));

const buildFallbackResponse = (messages: { role?: string; content?: string }[]) => {
  const userAnswerCount = getUserAnswers(messages).length;

  if (userAnswerCount >= fallbackQuestions.length) {
    return {
      resp: "I have the details I need. I will prepare your trip plan now.",
      ui: "final",
    };
  }

  return fallbackQuestions[userAnswerCount];
};

const hotelImages = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791",
  "https://images.unsplash.com/photo-1562790351-d273a961e0e9",
];

const activityImages = [
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
  "https://images.unsplash.com/photo-1533105079780-92b9be482077",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
  "https://images.unsplash.com/photo-1517760444937-f6397edcbbcd",
  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad",
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da",
  "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9",
  "https://images.unsplash.com/photo-1548013146-72479768bada",
  "https://images.unsplash.com/photo-1505761671935-60b3a7427bad",
  "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e",
  "https://images.unsplash.com/photo-1531572753322-ad063cecc140",
  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
  "https://images.unsplash.com/photo-1528181304800-259b08848526",
];

const getFallbackImage = (images: string[], index: number, destination: string) => {
  const baseUrl = images[index % images.length];
  const cacheKey = encodeURIComponent(`${destination}-${index}`);

  return `${baseUrl}?auto=format&fit=crop&w=900&q=80&sig=${cacheKey}`;
};

const getGooglePlacePhotoUrl = async (query: string, photoIndex = 0) => {
  const apiKey = process.env.GOOGLE_PLACE_API_KEY;
  const textQuery = query.trim();

  if (!apiKey || !textQuery) return '';

  try {
    const response = await fetch(GOOGLE_PLACES_TEXT_SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.photos",
      },
      body: JSON.stringify({
        textQuery,
        maxResultCount: 3,
      }),
    });

    if (!response.ok) return '';

    const result = await response.json();
    const selectedPlace = result?.places?.find((place: any) => Array.isArray(place?.photos) && place.photos.length > 0);
    const photos = selectedPlace?.photos ?? [];
    const selectedPhotoIndex = Math.abs(Number(photoIndex) || 0) % Math.max(photos.length, 1);
    const photoName = photos[selectedPhotoIndex]?.name;

    return photoName ? `/api/google-place-photo?name=${encodeURIComponent(photoName)}` : '';
  } catch {
    return '';
  }
};

const isUsableImageUrl = (url?: unknown) => {
  const value = String(url ?? '').trim().toLowerCase();

  return (value.startsWith('http') || value.startsWith('/api/google-place-photo')) && value !== 'string';
};

const normalizeTripImages = async (tripPlan: any) => {
  if (!tripPlan) return tripPlan;

  const destination = String(tripPlan.destination ?? 'trip');
  const usedImages = new Set<string>();

  tripPlan.hotels = Array.isArray(tripPlan.hotels)
    ? await Promise.all(tripPlan.hotels.map(async (hotel: any, index: number) => {
      const originalImageUrl = String(hotel?.hotel_image_url ?? '').trim();
      const placeQuery = [hotel?.hotel_name, hotel?.hotel_address, destination].filter(Boolean).join(' ');
      let imageUrl = await getGooglePlacePhotoUrl(placeQuery, index);

      if (!imageUrl && isUsableImageUrl(originalImageUrl)) {
        imageUrl = originalImageUrl;
      }

      if (!isUsableImageUrl(imageUrl) || usedImages.has(imageUrl)) {
        imageUrl = getFallbackImage(hotelImages, index, destination);
      }

      usedImages.add(imageUrl);

      return {
        ...hotel,
        hotel_image_url: imageUrl,
      };
    }))
    : [];

  let activityIndex = 0;
  tripPlan.itinerary = Array.isArray(tripPlan.itinerary)
    ? await Promise.all(tripPlan.itinerary.map(async (day: any) => ({
      ...day,
      activities: Array.isArray(day?.activities)
        ? await Promise.all(day.activities.map(async (activity: any) => {
          const originalImageUrl = String(activity?.place_image_url ?? '').trim();
          const currentIndex = activityIndex;
          activityIndex += 1;
          const placeQuery = [activity?.place_name, activity?.place_address, destination].filter(Boolean).join(' ');
          let imageUrl = await getGooglePlacePhotoUrl(placeQuery, currentIndex);

          if (!imageUrl && isUsableImageUrl(originalImageUrl)) {
            imageUrl = originalImageUrl;
          }

          if (!isUsableImageUrl(imageUrl) || usedImages.has(imageUrl)) {
            imageUrl = getFallbackImage(activityImages, currentIndex, destination);
          }

          usedImages.add(imageUrl);

          return {
            ...activity,
            place_image_url: imageUrl,
          };
        }))
        : [],
    })))
    : [];

  return tripPlan;
};

const buildFallbackTripPlan = (messages: { role?: string; content?: string }[]) => {
  const [
    origin = "Your starting location",
    destination = "Your destination",
    groupSize = "Travelers",
    budget = "Medium",
    duration = "3",
    interests = "sightseeing, food, and culture",
    preferences = "No special requirements",
  ] = getUserAnswers(messages);
  const durationNumber = Math.max(1, Math.min(Number.parseInt(duration, 10) || 3, 7));
  const days = Array.from({ length: durationNumber }, (_, index) => index + 1);

  return {
    trip_plan: {
      destination,
      duration: `${durationNumber} days`,
      origin,
      budget,
      group_size: groupSize,
      hotels: [
        {
          hotel_name: `${destination} Central Stay`,
          hotel_address: `Central area, ${destination}`,
          price_per_night: budget.toLowerCase().includes("low") ? "Budget-friendly" : budget.toLowerCase().includes("high") ? "Premium" : "Moderate",
          hotel_image_url: getFallbackImage(hotelImages, 0, destination),
          geo_coordinates: {
            latitude: 0,
            longitude: 0,
          },
          rating: 4.3,
          description: `Convenient stay for ${groupSize} with easy access to popular areas.`,
        },
        {
          hotel_name: `${destination} Comfort Inn`,
          hotel_address: `Tourist district, ${destination}`,
          price_per_night: budget.toLowerCase().includes("low") ? "Budget-friendly" : budget.toLowerCase().includes("high") ? "Premium" : "Moderate",
          hotel_image_url: getFallbackImage(hotelImages, 1, destination),
          geo_coordinates: {
            latitude: 0,
            longitude: 0,
          },
          rating: 4.1,
          description: `Comfortable option close to dining, transport, and sightseeing.`,
        },
      ],
      itinerary: days.map((day) => ({
        day,
        day_plan: `Explore ${destination} with a focus on ${interests}.`,
        best_time_to_visit_day: "Morning to evening",
        activities: [
          {
            place_name: `${destination} Highlights Walk`,
            place_details: `A relaxed introduction to local landmarks and neighborhoods. Preferences: ${preferences}.`,
            place_image_url: getFallbackImage(activityImages, (day - 1) * 2, destination),
            geo_coordinates: {
              latitude: 0,
              longitude: 0,
            },
            place_address: `Popular area, ${destination}`,
            ticket_pricing: "Varies",
            time_travel_each_location: "20-30 minutes",
            best_time_to_visit: "Morning",
          },
          {
            place_name: `${destination} Local Food and Culture Stop`,
            place_details: `Try local food and cultural experiences matched to ${interests}.`,
            place_image_url: getFallbackImage(activityImages, (day - 1) * 2 + 1, destination),
            geo_coordinates: {
              latitude: 0,
              longitude: 0,
            },
            place_address: `Local market area, ${destination}`,
            ticket_pricing: "Free entry; food costs extra",
            time_travel_each_location: "15-25 minutes",
            best_time_to_visit: "Evening",
          },
        ],
      })),
    },
  };
};

export async function POST(req:NextRequest) {
  const {messages,isFinal} = await req.json();
  const user=await currentUser();
  const {has} =await auth();
  const hasPremiumAccess = has({ plan: 'month' });
    const decision = await aj.protect(req, { userId:user?.primaryEmailAddress?.emailAddress??'', requested: isFinal?5:0 }); 

    //@ts-ignore
  if(decision?.reason?.remaining == 0 && !hasPremiumAccess){
    return NextResponse.json({
      resp:'No free credit remaining',
      ui:'limit'
    }, { status: 429 })
  }
  
  const chatMessages = Array.isArray(messages)
    ? messages.map((message) => ({
      role: message.role,
      content: message.content,
    }))
    : [];

  const useLocalFallback = !process.env.OPENROUTER_API_KEY
    || process.env.OPENROUTER_API_KEY.includes('your_');

  if (useLocalFallback) {
    const fallbackPayload = isFinal ? buildFallbackTripPlan(chatMessages) : buildFallbackResponse(chatMessages);

    return NextResponse.json(
      isFinal
        ? { ...fallbackPayload, trip_plan: await normalizeTripImages((fallbackPayload as any).trip_plan) }
        : fallbackPayload
    );
  }

  try{
    const completion =await openai.chat.completions.create({
      model: 'openai/gpt-4.1-mini',
      response_format: {type:'json_object'},
      max_tokens: isFinal ? 4000 :200,
      messages: [
        {
          role: 'system',
          content: isFinal?FINAL_PROMPT:PROMPT
        },
        ...chatMessages
      ],
    });

    const message = completion.choices[0].message;
    const parsed = parseJsonContent(message.content ?? '{}');

    if (isFinal) {
      if (!parsed?.trip_plan && parsed?.destination) {
        return NextResponse.json({ trip_plan: await normalizeTripImages(parsed) });
      }

      if (!parsed?.trip_plan) {
        return NextResponse.json(
          {
            error: "AI response did not include trip_plan",
            details: parsed,
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ...parsed,
        trip_plan: await normalizeTripImages(parsed.trip_plan),
      });
    }

    const normalizedUi = normalizeUi(parsed?.ui);

    return NextResponse.json({
      resp: parsed?.resp ?? '',
      ui: normalizedUi !== 'final' && shouldHideUi(parsed?.resp) ? '' : normalizedUi,
    });
  }catch(e) {
    console.error("AI model route failed:", e);
    const details = getErrorMessage(e);

    if (isOpenRouterCreditError(e) || isOpenRouterAuthenticationError(e)) {
      const fallbackPayload = isFinal ? buildFallbackTripPlan(chatMessages) : buildFallbackResponse(chatMessages);

      return NextResponse.json(
        isFinal
          ? {
            ...fallbackPayload,
            trip_plan: await normalizeTripImages((fallbackPayload as any).trip_plan),
          }
          : fallbackPayload
      );
    }

    return NextResponse.json(
      {
        error: isFinal
          ? `Final trip generation failed: ${details}`
          : `AI model request failed: ${details}`,
        details,
      },
      { status: 500 }
    );
  }
}
