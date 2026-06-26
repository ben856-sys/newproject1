'use client'                   

import Hero from './_components/Hero'
import { PopularCityList } from './_components/PopulerCityList'

export default function Home() {
  return (
    <div>
      <Hero />
      <PopularCityList />
    </div>
  )
}