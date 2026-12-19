import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, Link } from "framer"

interface Props {
    deploymentUrl: string
    emptyText: string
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

// Framer page id of the Bubblegram Builder page (/builder)
const BUILDER_PAGE_ID = "lpFHNql4B"

const serif = '"Spectral", Georgia, serif'
const mono = '"IBM Plex Mono", ui-monospace, monospace'

interface Saved {
    _id: string
    _creationTime: number
    figTitle: string
    fileName: string
    table: string
    settings: any
}

const SAMPLE: Saved[] = [
    { _id: "a", _creationTime: 0, figTitle: "Differentially abundant taxa by diet", fileName: "maaslin_results.tsv", table: "a\nb\nc", settings: { labA: "Regular diet", labB: "High sugar diet" } },
    { _id: "b", _creationTime: 0, figTitle: "Cecal taxa, week 8", fileName: "", table: "a\nb", settings: { labA: "Control", labB: "Treated" } },
]

function rowCount(table: string) {
    return Math.max(0, String(table || "").split(/\r?\n/).filter((l) => l.trim().length).length - 1)
}

/**
 * Lists the figures saved from the Bubblegram Builder (Convex "bubblegrams" table), newest first.
 * "Open in Builder" hands the figure to the Builder page.
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function SavedFigures(props: Props) {
    const { deploymentUrl, emptyText, style } = props
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const [items, setItems] = React.useState<Saved[] | null>(null)
    const [error, setError] = React.useState("")
    const [busy, setBusy] = React.useState(false)

    const load = React.useCallback(async () => {
        setBusy(true)
        setError("")
        try {
            const value = await callConvex(deploymentUrl, "query", "bubblegrams:list", {})
            setItems(Array.isArray(value) ? value : [])
        } catch (e: any) {
            setError("Couldn’t load saved figures: " + (e && e.message ? e.message : "unknown error"))
        }
        setBusy(false)
    }, [deploymentUrl])

    React.useEffect(() => {
        if (!onCanvas) load()
    }, [load])

    const open = (item: Saved) => {
        try {
            window.sessionStorage.setItem(
                PENDING_KEY,
                JSON.stringify({ figTitle: item.figTitle, fileName: item.fileName, table: item.table, settings: item.settings })
            )
        } catch (e) {
            setError("Couldn’t hand this figure to the Builder in this browser")
        }
    }

    const shown = onCanvas ? SAMPLE : items
    const small: React.CSSProperties = { fontSize: 12.5, lineHeight: 1.5, color: fg2 }

    return (
        <div style={{ ...style, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 16, fontFamily: ui }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px" }}>
                <span role="status" aria-live="polite" style={{ ...small, color: error ? bad : fg2 }}>
                    {error
                        ? error
                        : shown === null
                          ? "Loading saved figures…"
                          : shown.length + (shown.length === 1 ? " saved figure" : " saved figures")}
                </span>
                <button
                    type="button"
                    onClick={load}
                    disabled={busy || onCanvas}
                    style={{
                        appearance: "none",
                        background: "transparent",
                        border: "1px solid " + line,
                        borderRadius: 6,
                        padding: "6px 12px",
                        color: fg,
                        fontFamily: ui,
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        cursor: busy ? "default" : "pointer",
                        opacity: busy ? 0.6 : 1,
                    }}
                >
                    {busy ? "Refreshing…" : "Refresh"}
                </button>
            </div>

            {shown !== null && shown.length === 0 && !error ? (
                <div style={{ ...small, padding: "32px 16px", border: "1.5px dashed " + line, borderRadius: 7, textAlign: "center" }}>
                    {emptyText}
                </div>
            ) : null}

            {shown && shown.length ? (
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
                    {shown.map((item) => {
                        const s = item.settings || {}
                        const when = item._creationTime && !onCanvas ? new Date(item._creationTime).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "Saved date"
                        return (
                            <li
                                key={item._id}
                                style={{
                                    boxSizing: "border-box",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 10,
                                    padding: 16,
                                    background: surface,
                                    border: "1px solid " + line,
                                    borderRadius: 7,
                                }}
                            >
                                <span style={{ fontFamily: serif, fontSize: 19, lineHeight: 1.3, fontWeight: 600, color: fg, overflowWrap: "anywhere" }}>
                                    {item.figTitle || "Untitled figure"}
                                </span>
                                <span style={{ ...small, overflowWrap: "anywhere" }}>
                                    {(s.labA || "Panel A") + " vs " + (s.labB || "Panel B")}
                                </span>
                                <span style={{ fontFamily: mono, fontSize: 11.5, lineHeight: 1.5, color: fg3, overflowWrap: "anywhere" }}>
                                    {(item.fileName || "Pasted table") + " · " + rowCount(item.table) + " rows · " + when}
                                </span>
                                {/* The figure is stashed in the capture phase, before the page link navigates */}
                                <span onClickCapture={() => open(item)} style={{ alignSelf: "flex-start", marginTop: 2, display: "inline-flex" }}>
                                    <Link href={{ webPageId: BUILDER_PAGE_ID }}>
                                        <a
                                            style={{
                                                display: "inline-block",
                                                borderRadius: 6,
                                                padding: "8px 16px",
                                                background: accent,
                                                color: accentInk,
                                                fontFamily: ui,
                                                fontSize: 12.5,
                                                lineHeight: 1.5,
                                                fontWeight: 500,
                                                textDecoration: "none",
                                                cursor: "pointer",
                                            }}
                                        >
                                            Open in Builder
                                        </a>
                                    </Link>
                                </span>
                            </li>
                        )
                    })}
                </ul>
            ) : null}
        </div>
    )
}

SavedFigures.defaultProps = {
    deploymentUrl: "https://striped-chameleon-244.convex.cloud",
    emptyText: "No figures have been saved yet. Build one in the Bubblegram Builder and press “Save figure”.",
}

addPropertyControls(SavedFigures, {
    deploymentUrl: { type: ControlType.String, title: "Convex URL", defaultValue: "https://striped-chameleon-244.convex.cloud" },
    emptyText: { type: ControlType.String, title: "Empty text", displayTextArea: true, defaultValue: "No figures have been saved yet. Build one in the Bubblegram Builder and press “Save figure”." },
})
