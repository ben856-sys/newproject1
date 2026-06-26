"use client";

import React from "react";
import { Carousel, Card } from "@/components/ui/apple-cards-carousel";

export function PopularCityList() {
  const cards = data.map((card, index) => (
    <Card key={card.src} card={card} index={index} layout={true} />
  ));

  return (
    <div className="w-full h-full py-20">
      <h2 className="max-w-7xl pl-4 mx-auto text-xl md:text-3xl font-bold text-neutral-800 dark:text-neutral-200 font-sans">
       Populer Destination To Visit.
      </h2>
      <Carousel items={cards} />
    </div>
  );
}

const DummyContent = () => {
  return (
    <>
      {[...new Array(3).fill(1)].map((_, index) => {
        return (
          <div
            key={"dummy-content" + index}
            className="bg-[#F5F5F7] p-8 md:p-14 rounded-3xl mb-4"
          >
            <p className="text-neutral-600 text-base md:text-2xl font-sans max-w-3xl mx-auto">
              <span className="font-bold text-neutral-700">
                The first rule of Apple club is that you boast about Apple club.
              </span>{" "}
              Keep a journal, quickly jot down a grocery list, and take amazing
              class notes. Want to convert those notes to text? No problem.
              Langotiya jeetu ka mara hua yaar is ready to capture every
              thought.
            </p>
            <img
              src="https://assets.aceternity.com/macbook.png"
              alt="Macbook mockup from Aceternity UI"
              height="500"
              width="500"
              className="md:w-1/2 md:h-1/2 h-full w-full mx-auto object-contain"
            />
          </div>
        );
      })}
    </>
  );
};

const data = [

 
  {
    category: "Mumbai, India",
    title: "Gateway of India & Marine Drive",
    src: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
  {
    category: "Delhi, India",
    title: "Red Fort & India Gate",
    src: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
  {
    category: "Jaipur, India",
    title: "Hawa Mahal & Amber Fort",
    src: "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
  {
    category: "Goa, India",
    title: "Beaches, Nightlife & Portuguese Culture",
    src: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
  {
    category: "Manali, India",
    title: "Snow Mountains & Adventure",
    src: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
{
  category: "Srinagar, Kashmir",
  title: "Dal Lake, Houseboats & Shikara Ride",
 src: "https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=1200&q=80&auto=format&fit=crop",
  content: <DummyContent />,
},
  {
    category: "Jaisalmer, Rajasthan",
    title: "Golden City, Desert Safari & Sand Dunes",
   src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
  {
    category: "Varanasi, India",
    title: "Ganga Aarti & Spiritual Vibes",
    src: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=1200&q=80&auto=format&fit=crop",
    content: <DummyContent />,
  },
];