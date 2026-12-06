import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "./framer-preview.js"
import { motion, useScroll, useTransform } from "framer-motion"

const FONT = 'Inter, "Inter Placeholder", system-ui, -apple-system, sans-serif'
const EASE = [0.22, 1, 0.36, 1] as any
const Fonts = () => null
function LazyVideo({ src }: { src: string }) {
    const ref = React.useRef<HTMLVideoElement>(null)
    const [near, setNear] = React.useState(false)
    React.useEffect(() => {
        const v = ref.current; if (!v) return
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); v.play().catch(() => {}) } else v.pause() }, { rootMargin: "200px 0px" })
        io.observe(v); return () => io.disconnect()
    }, [])
    return <video ref={ref} src={near ? src : undefined} muted loop playsInline preload="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
}
const CARD: React.CSSProperties = { background: "#FAFAFA", border: "1px solid #EDEDED", borderRadius: 16 }
const isCanvas = () => RenderTarget.current() === RenderTarget.canvas
const img = (v: any) => (v && (v.src || v)) || ""
function useWidth(ref: React.RefObject<HTMLElement>) {
    const [w, setW] = React.useState(1200)
    React.useLayoutEffect(() => {
        if (!ref.current) return
        const ro = new ResizeObserver((e) => setW(e[0].contentRect.width))
        ro.observe(ref.current); return () => ro.disconnect()
    }, [])
    return w
}

/* ───────────────── FULL IMAGE CARD ───────────────── */
export function CSImageCard(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const c = isCanvas()
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
    const s = useTransform(scrollYProgress, [0, 1], [1.08, 1])
    return (
        <section ref={ref} style={{ width: "100%", padding: "0 16px 16px", background: p.bg, boxSizing: "border-box" }}>
            <motion.div initial={c ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: EASE }}
                style={{ borderRadius: 16, overflow: "hidden", height: w < 810 ? 320 : p.height, position: "relative", background: p.fill }}>
                <motion.div style={{ position: "absolute", inset: 0, scale: c ? 1 : s, background: `center / cover no-repeat url(${img(p.image)})` }}>{p.video ? <LazyVideo src={p.video} /> : null}</motion.div>
            </motion.div>
        </section>
    )
}
CSImageCard.defaultProps = { height: 885, bg: "#FFFFFF", fill: "#E9EDF8" }
addPropertyControls(CSImageCard, {
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    video: { type: ControlType.String, title: "Video URL" },
    height: { type: ControlType.Number, title: "Height", min: 200, max: 1400 },
    fill: { type: ControlType.Color, title: "Fill" },
    bg: { type: ControlType.Color, title: "BG" },
})

/* ───────────────── AI AGENT PROMPT ───────────────── */
const ICONS: Record<string, JSX.Element> = {
    plane: <path d="M2 16l20-8-20-8 3 8-3 8zm3-8h10" />,
    hotel: <path d="M3 21V5h12v16M15 9h6v12M7 9h4M7 13h4M7 17h4" />,
    chat: <path d="M4 5h16v11H9l-5 4z" />,
    card: <path d="M3 6h18v12H3zM3 10h18" />,
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
    gear: <path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />,
    passport: <path d="M6 3h12v18H6zM12 9a3 3 0 100 6 3 3 0 000-6zM9 18h6" />,
    calendar: <path d="M4 5h16v15H4zM4 9h16M9 3v4M15 3v4" />,
    mail: <path d="M3 5h18v14H3zM3 6l9 7 9-7" />,
}
function Icon({ name, color, size = 18 }: any) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[name] || ICONS.gear}</svg>
}
function useTyping(list: string[], on: boolean) {
    const [t, setT] = React.useState("")
    React.useEffect(() => {
        if (!on || !list.length) return
        let i = 0, j = 0, del = false, timer: any
        const tick = () => {
            const s = list[i % list.length]
            if (!del) { j++; setT(s.slice(0, j)); if (j >= s.length) { del = true; timer = setTimeout(tick, 1800); return } timer = setTimeout(tick, 38) }
            else { j--; setT(s.slice(0, j)); if (j <= 0) { del = false; i++; timer = setTimeout(tick, 400); return } timer = setTimeout(tick, 18) }
        }
        timer = setTimeout(tick, 600)
        return () => clearTimeout(timer)
    }, [on, list.join("§")])
    return t
}
export function CSAgentPrompt(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    const c = isCanvas()
    const [on, setOn] = React.useState(false)
    const items = ((p.tools || []) as string[]).slice(0, 6)
    const typed = useTyping(p.prompts || [], on && !c)
    const n = items.length || 1
    const pillW = n * 44 + 16
    return (
        <section ref={ref} style={{ width: "100%", padding: "0 16px 16px", background: p.bg, fontFamily: FONT, boxSizing: "border-box" }}>
            <Fonts />
            <motion.div onViewportEnter={() => setOn(true)} viewport={{ once: true, amount: 0.35 }}
                style={{ ...CARD, height: m ? 560 : 952, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* tool pill */}
                <motion.div initial={c ? false : { opacity: 0, y: -12 }} animate={on || c ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: EASE }}
                    style={{ marginTop: m ? 60 : 96, display: "flex", gap: 6, padding: 8, borderRadius: 999, background: "#fff", border: "1px solid #EAEAEA", boxShadow: "0 10px 30px rgba(17,24,39,.08)" }}>
                    {items.map((s, i) => {
                        const [label, icon] = s.split("|")
                        return (
                            <motion.div key={i} title={label} initial={c ? false : { opacity: 0, scale: 0.6 }} animate={on || c ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 0.15 + i * 0.07, type: "spring", stiffness: 380, damping: 22 }}
                                style={{ width: 38, height: 38, borderRadius: 19, background: "#fff", border: "1px solid #EFEFEF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Icon name={icon || "gear"} color={p.accent} />
                            </motion.div>
                        )
                    })}
                </motion.div>
                {/* connectors */}
                <svg width={pillW} height={m ? 220 : 360} viewBox={`0 0 ${pillW} ${m ? 220 : 360}`} style={{ overflow: "visible" }}>
                    {items.map((_, i) => {
                        const x = 8 + 19 + i * 44, mid = pillW / 2, H = m ? 220 : 360
                        return <motion.path key={i} d={`M${x} 0 C${x} 22, ${mid} 14, ${mid} 36`} fill="none" stroke="#B9B9C6" strokeWidth="1.2" strokeDasharray="3 4"
                            initial={c ? false : { pathLength: 0, opacity: 0 }} animate={on || c ? { pathLength: 1, opacity: 1 } : {}} transition={{ delay: 0.45 + i * 0.05, duration: 0.6, ease: "easeOut" }} />
                    })}
                    <motion.path d={`M${pillW / 2} 36 L${pillW / 2} ${m ? 220 : 360}`} fill="none" stroke="#B9B9C6" strokeWidth="1.2" strokeDasharray="3 4"
                        initial={c ? false : { pathLength: 0 }} animate={on || c ? { pathLength: 1 } : {}} transition={{ delay: 0.8, duration: 0.9, ease: "easeInOut" }} />
                    <motion.circle r="3" fill={p.accent} cx={pillW / 2}
                        initial={{ cy: 36, opacity: 0 }} animate={on && !c ? { cy: [36, m ? 220 : 360], opacity: [0, 1, 1, 0] } : {}} transition={{ delay: 1.6, duration: 1.6, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }} />
                </svg>
                {/* prompt box with stacked glow layers */}
                <div style={{ position: "relative", width: m ? "92%" : 600 }}>
                    {[0, 1, 2].map((k) => (
                        <motion.div key={k} initial={c ? false : { opacity: 0, scale: 0.97 }} animate={on || c ? { opacity: 1 - k * 0.3, scale: 1 } : {}} transition={{ delay: 1.1 + k * 0.12, duration: 0.8, ease: EASE }}
                            style={{ position: "absolute", left: -(k + 1) * 19, right: -(k + 1) * 19, top: -(k + 1) * 19, bottom: -(k + 1) * 19, borderRadius: 22 + k * 10, border: "1px solid rgba(120,140,220,.14)", background: `rgba(120,140,220,${0.035 - k * 0.01})` }} />
                    ))}
                    <motion.div initial={c ? false : { opacity: 0, y: 16, scale: 0.98 }} animate={on || c ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ delay: 1.0, duration: 0.8, ease: EASE }}
                        style={{ position: "relative", background: "#fff", borderRadius: 18, border: "1px solid #E7E7EE", boxShadow: "0 18px 40px rgba(17,24,39,.08)", padding: "18px 16px 14px" }}>
                        <div style={{ minHeight: 44, fontSize: 15, color: "#222", lineHeight: 1.5 }}>
                            {c ? (p.prompts || [""])[0] : typed}
                            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ display: "inline-block", width: 2, height: 18, background: p.accent, marginLeft: 2, verticalAlign: "-3px" }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: "#F2F0FF", color: p.accent, fontSize: 13, fontWeight: 500 }}><Icon name="chat" color={p.accent} size={14} />{p.agentName}</span>
                            <span style={{ fontSize: 13, color: "#333" }}>✦ Improve prompt</span>
                            <span style={{ marginLeft: "auto", width: 30, height: 30, borderRadius: 15, background: p.accent, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 15 }}>↑</span>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </section>
    )
}
CSAgentPrompt.defaultProps = { bg: "#FFFFFF", accent: "#5B4BDB", agentName: "AI Agent", tools: ["Flights|plane", "Hotels|hotel", "Visas|passport", "Support|chat", "Payments|card"], prompts: ["Plan a 3-day trip"] }
addPropertyControls(CSAgentPrompt, {
    agentName: { type: ControlType.String, title: "Agent Name" },
    tools: { type: ControlType.Array, title: "Tools", control: { type: ControlType.String, placeholder: "Label|icon" }, maxCount: 6 },
    prompts: { type: ControlType.Array, title: "Prompts", control: { type: ControlType.String } },
    accent: { type: ControlType.Color, title: "Accent" },
    bg: { type: ControlType.Color, title: "BG" },
})

/* ───────────────── SLIDE-THROUGH SCREEN GALLERY ───────────────── */
function Slide({ src, video, travel, width, radius, bezel }: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const c = isCanvas()
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
    const x = useTransform(scrollYProgress, [0, 0.5, 1], [travel, 0, -travel])
    return (
        <motion.div ref={ref} style={{ x: c ? 0 : x, width, maxWidth: "92%", aspectRatio: "860 / 549", borderRadius: radius, background: bezel, padding: 10, boxSizing: "border-box", boxShadow: "0 40px 80px rgba(17,24,39,.14)" }}>
            <div style={{ position: "relative", overflow: "hidden", width: "100%", height: "100%", borderRadius: radius - 8, background: `#F4F5F8 center / cover no-repeat url(${img(src)})` }}>{video ? <LazyVideo src={video} /> : null}</div>
        </motion.div>
    )
}
export function CSSlideGallery(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    const imgs = (p.images || []) as any[]
    const vids = (p.videos || []) as string[]
    const list = Array.from({ length: Math.max(imgs.length, vids.length) }, (_, i) => i)
    return (
        <section ref={ref} style={{ width: "100%", background: p.bg, padding: `${m ? 60 : 144}px 0`, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", gap: m ? 32 : 56 }}>
            {list.map((i) => <Slide key={i} src={imgs[i]} video={vids[i]} travel={m ? 140 : p.travel} width={p.width} radius={p.radius} bezel={p.bezel} />)}
        </section>
    )
}
CSSlideGallery.defaultProps = { images: [], travel: 576, width: 860, radius: 28, bezel: "#111318", bg: "#FFFFFF" }
addPropertyControls(CSSlideGallery, {
    images: { type: ControlType.Array, title: "Screens", control: { type: ControlType.ResponsiveImage } },
    videos: { type: ControlType.Array, title: "Videos (by slot)", control: { type: ControlType.String } },
    travel: { type: ControlType.Number, title: "Travel", min: 0, max: 1000 },
    width: { type: ControlType.Number, title: "Width", min: 300, max: 1400 },
    radius: { type: ControlType.Number, title: "Radius", min: 0, max: 60 },
    bezel: { type: ControlType.Color, title: "Bezel" },
    bg: { type: ControlType.Color, title: "BG" },
})
