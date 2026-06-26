"use client"
import { PricingTable } from "@clerk/nextjs"

export default function PricingPage() {
  return (
    <div className="mt-20">
      <h2 className="font-bold text-3xl my-5">
        AI-Powered Trip Planning - Pick Your Plan
      </h2>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "0 1rem" }}>
        <PricingTable />
      </div>
    </div>
  )
}
