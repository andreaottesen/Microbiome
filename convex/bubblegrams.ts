import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

export const save = mutation({
    args: { figTitle: v.string(), fileName: v.string(), table: v.string(), settings: v.any() },
    handler: async (ctx, args) => ctx.db.insert("bubblegrams", args),
})

export const list = query({
    args: {},
    handler: async (ctx) => ctx.db.query("bubblegrams").order("desc").take(50),
})
