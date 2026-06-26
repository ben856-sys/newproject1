import { defineSchema,defineTable } from "convex/server";
import { v } from "convex/values";
 export type TripInfo = {
  destination: string;
  duration: string;
  budget: string;
  origin: string;
  photoUrl?: string; // add this
}

export default defineSchema({
    UserTable : defineTable({
        name : v.string(),
        imageUrl : v.string(),
        email : v.string(),
        subcription :v.optional (v.string()),
    }),
    TripDetailTable: defineTable({
        tripId : v.string(),
        tripDetail : v.any(),
        uid : v.id('UserTable'),
        })
        
})