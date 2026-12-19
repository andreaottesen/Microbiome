import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
    numbers: defineTable({ value: v.number() }),
    bubblegrams: defineTable({
        figTitle: v.string(),
        fileName: v.string(),
        table: v.string(),
        settings: v.any(),
    }),
})
