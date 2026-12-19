import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, Link } from "framer"
import { useBubblegram } from "./BubblegramStore.tsx" // shares the global Bubblegram store with the Builder

interface Props {
    deploymentUrl: string
    label: string
    linkLabel: string
    style?: React.CSSProperties
}

// Project colour tokens, with light-mode fallbacks for the canvas
const surface = "var(--token-F8NZvYWAS, #ffffff)"
const line = "var(--token-I9n9DztT5, #d6dbd0)"
const accent = "var(--token-YA_naxYaU, #4a5b7a)"
const accentInk = "var(--token-bb4nut_M3, #ffffff)"
const fg = "var(--token-fPUkbiLeQ, #171c16)"
const fg2 = "var(--token-pHZAgf_Og, #555d51)"
const fg3 = "var(--token-jYAQmAicR, #89907f)"
const ok = "var(--token-WHi376Gj1, #2f6b45)"
const bad = "var(--token-xtjErsNky, #9c3222)"
const ui = '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, sans-serif'

// Handed from the Saved figures page to the Builder page through sessionStorage
const PENDING_KEY = "bubblegram:pendingLoad"

// Convex HTTP API: POST {url}/api/query or /api/mutation with { path, args, format }
async function callConvex(base: string, kind: "query" | "mutation", path: string, args: object) {
    const url = String(base || "").trim().replace(/\/+$/, "") + "/api/" + kind
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, args, format: "json" }),
    })
    let data: any = null
    try {
        data = await res.json()
    } catch (e) {
        data = null
    }
    if (!res.ok || !data || data.status !== "success") {
        throw new Error((data && data.errorMessage) || "Request failed (" + res.status + ")")
    }
    return data.value
}

// Framer page id of the Saved Figures page (/saved); a page link works in preview and on the live site
const SAVED_PAGE_ID = "B7fdoyyNf"

// Convex rejects documents over about 1 MB, so stop well short of that
const MAX_CHARS = 900000

/**
 * Bar for the Bubblegram Builder page. "Save figure" sends the current table and settings to the
 * Convex "bubblegrams" table. On load it also applies a figure picked on the Saved figures page.
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function SaveFigure(props: Props) {
    const { deploymentUrl, label, linkLabel, style } = props
    const [store, setStore] = useBubblegram()
    const [busy, setBusy] = React.useState(false)
    const [note, setNote] = React.useState<{ kind: "idle" | "ok" | "bad"; text: string }>({ kind: "idle", text: "" })
    const [hover, setHover] = React.useState(false)

    // Apply a figure chosen on the Saved figures page, once
    React.useEffect(() => {
        if (RenderTarget.current() === RenderTarget.canvas) return
        try {
            const raw = window.sessionStorage.getItem(PENDING_KEY)
            if (!raw) return
            window.sessionStorage.removeItem(PENDING_KEY)
            const saved = JSON.parse(raw)
            if (!saved || typeof saved.table !== "string") return
            const patch: any = {}
            const settings = saved.settings && typeof saved.settings === "object" ? saved.settings : {}
            for (const key of Object.keys(settings)) if (key in store) patch[key] = settings[key]
            patch.table = saved.table
            patch.fileName = saved.fileName || ""
            if (saved.figTitle) patch.figTitle = saved.figTitle
            setStore(patch)
            setNote({ kind: "ok", text: "Loaded “" + (saved.figTitle || "Untitled figure") + "” from saved figures" })
        } catch (e) {
            // storage unavailable or bad data: keep the Builder as it is
        }
    }, [])

    const save = async () => {
        if (busy) return
        const table = String(store.table || "")
        if (!table.trim()) {
            setNote({ kind: "bad", text: "There’s no table to save yet" })
            return
        }
        if (table.length > MAX_CHARS) {
            setNote({ kind: "bad", text: "This table is too large to save (limit is about 900,000 characters)" })
            return
        }
        const { table: _t, fileName, figTitle, ...settings } = store as any
        setBusy(true)
        setNote({ kind: "idle", text: "Saving…" })
        try {
            await callConvex(deploymentUrl, "mutation", "bubblegrams:save", {
                figTitle: String(figTitle || "Untitled figure"),
                fileName: String(fileName || ""),
                table,
                settings,
            })
            setNote({ kind: "ok", text: "Saved. It now appears under saved figures." })
        } catch (e: any) {
            setNote({ kind: "bad", text: "Couldn’t save: " + (e && e.message ? e.message : "unknown error") })
        }
        setBusy(false)
    }

    return (
        <div
            style={{
                ...style,
                boxSizing: "border-box",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px 16px",
                padding: "10px 16px",
                background: surface,
                borderBottom: "1px solid " + line,
                fontFamily: ui,
            }}
        >
            <span
                role="status"
                aria-live="polite"
                style={{
                    flex: "1 1 200px",
                    minWidth: 0,
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: note.kind === "bad" ? bad : note.kind === "ok" ? ok : fg2,
                }}
            >
                {note.text || "Save this figure so anyone visiting the site can open it."}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <Link href={{ webPageId: SAVED_PAGE_ID }}>
                    <a style={{ fontSize: 12.5, lineHeight: 1.5, color: fg2, textDecoration: "underline", cursor: "pointer" }}>
                        {linkLabel}
                    </a>
                </Link>
                <button
                    type="button"
                    onClick={save}
                    disabled={busy}
                    onMouseEnter={() => setHover(true)}
                    onMouseLeave={() => setHover(false)}
                    style={{
                        appearance: "none",
                        border: "none",
                        borderRadius: 6,
                        padding: "8px 16px",
                        background: accent,
                        color: accentInk,
                        fontFamily: ui,
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        fontWeight: 500,
                        cursor: busy ? "default" : "pointer",
                        opacity: busy ? 0.6 : hover ? 0.88 : 1,
                        transition: "opacity .12s ease",
                    }}
                >
                    {busy ? "Saving…" : label}
                </button>
            </span>
        </div>
    )
}

SaveFigure.defaultProps = {
    deploymentUrl: "https://striped-chameleon-244.convex.cloud",
    label: "Save figure",
    linkLabel: "View saved figures",
}

addPropertyControls(SaveFigure, {
    deploymentUrl: { type: ControlType.String, title: "Convex URL", defaultValue: "https://striped-chameleon-244.convex.cloud" },
    label: { type: ControlType.String, title: "Button", defaultValue: "Save figure" },
    linkLabel: { type: ControlType.String, title: "Link", defaultValue: "View saved figures" },
})
