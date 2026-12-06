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
function Up({ children, y = 24, d = 0, dur = 0.8, style, amount = 0.25 }: any) {
    const c = isCanvas()
    return <motion.div style={style} initial={c ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount }} transition={{ duration: dur, ease: EASE, delay: d }}>{children}</motion.div>
}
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
    users: <path d="M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 100-6M22 21c0-3-2-5-5-5.5" />,
    phone: <path d="M5 3h4l2 5-3 2a11 11 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z" />,
    spark: <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" />,
}
function Icon({ name, color, size = 26 }: any) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS[name] || ICONS.spark}</svg>
}

/* ───────────────── PLATFORM TILES ───────────────── */
export function CSPlatforms(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    const items = (p.items || []) as string[]
    return (
        <section ref={ref} style={{ width: "100%", padding: "0 16px 16px", background: p.bg, fontFamily: FONT, boxSizing: "border-box" }}>
            <Fonts />
            <div style={{ ...CARD, padding: m ? "56px 16px" : "88px 24px 120px", textAlign: "center" }}>
                <Up><h2 style={{ margin: 0, fontSize: m ? 30 : 44, lineHeight: 1.12, fontWeight: 500, letterSpacing: "-0.02em", color: "#1A1A1A" }}>{p.h1}<br /><span style={{ color: p.accent }}>{p.h2}</span></h2></Up>
                <Up d={0.08}><p style={{ margin: "20px auto 0", maxWidth: 560, fontSize: 17, lineHeight: 1.6, color: "#111", opacity: 0.7 }}>{p.sub}</p></Up>
                <div style={{ display: "grid", gridTemplateColumns: m ? "repeat(2, 1fr)" : `repeat(${Math.max(items.length, 1)}, 1fr)`, gap: 16, marginTop: m ? 36 : 64 }}>
                    {items.map((s, i) => {
                        const [label, icon] = s.split("|")
                        return (
                            <Up key={i} d={0.1 + i * 0.06} style={{ background: "#fff", border: "1px solid #EDEDED", borderRadius: 12, height: m ? 130 : 174, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                                <motion.div whileHover={{ scale: 1.08, rotate: -4 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}><Icon name={icon} color={p.iconColor} /></motion.div>
                                <div style={{ fontSize: 17, color: "#111" }}>{label}</div>
                            </Up>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
CSPlatforms.defaultProps = { bg: "#FFFFFF", accent: "#2D6FE8", iconColor: "#1F3FB3", h1: "Headline", h2: "Accent line", sub: "", items: [] }
addPropertyControls(CSPlatforms, {
    h1: { type: ControlType.String, title: "Headline 1" }, h2: { type: ControlType.String, title: "Headline 2" },
    sub: { type: ControlType.String, title: "Sub", displayTextArea: true },
    items: { type: ControlType.Array, title: "Tiles", control: { type: ControlType.String, placeholder: "Label|icon" } },
    accent: { type: ControlType.Color, title: "Accent" }, iconColor: { type: ControlType.Color, title: "Icon" }, bg: { type: ControlType.Color, title: "BG" },
})

/* ───────────────── INTEGRATION DIAGRAM ───────────────── */
function Group({ title, items, tint, d }: any) {
    const list = (items || "").split(",").map((s: string) => s.trim()).filter(Boolean)
    return (
        <Up d={d} style={{ background: tint, borderRadius: 16, padding: 14, border: "1px solid rgba(0,0,0,.05)" }}>
            <div style={{ fontSize: 13, color: "#333", margin: "2px 2px 10px" }}>{title}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {list.map((s: string, i: number) => (
                    <div key={i} style={{ gridColumn: list.length % 2 && i === list.length - 1 ? "1 / -1" : undefined, background: "#fff", borderRadius: 10, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 500, color: "#222", boxShadow: "0 1px 2px rgba(0,0,0,.04)", border: "1px solid #EFEFEF" }}>{s}</div>
                ))}
            </div>
        </Up>
    )
}
function Arrows({ up, color, on }: any) {
    const c = isCanvas()
    const d = up ? "M120 60 V30 H310 V8 M500 60 V30 H310" : "M120 0 V30 H310 V52 M500 0 V30 H310"
    return (
        <svg viewBox="0 0 620 60" width="100%" height="60" preserveAspectRatio="none" style={{ display: "block" }}>
            <motion.path d={d} fill="none" stroke={color} strokeWidth="1.6" initial={c ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: "easeInOut" }} />
            <path d={up ? "M304 14 L310 6 L316 14" : "M304 46 L310 54 L316 46"} fill="none" stroke={color} strokeWidth="1.6" />
        </svg>
    )
}
export function CSDiagram(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    return (
        <section ref={ref} style={{ width: "100%", padding: "0 16px 16px", background: p.bg, fontFamily: FONT, boxSizing: "border-box" }}>
            <Fonts />
            <style>{`@keyframes csShine{0%{background-position:0% 50%}100%{background-position:200% 50%}}`}</style>
            <div style={{ ...CARD, padding: m ? "48px 16px" : "120px 0" }}>
                <div style={{ width: m ? "100%" : 668, margin: "0 auto" }}>
                    <div style={{ display: "grid", gridTemplateColumns: m ? "1fr" : "1fr 1fr", gap: 16 }}>
                        <Group title={p.t1} items={p.i1} tint="#F8EEF4" d={0} />
                        <Group title={p.t2} items={p.i2} tint="#F7EFE9" d={0.08} />
                    </div>
                    {!m ? <Arrows up={false} color={p.line} /> : <div style={{ height: 16 }} />}
                    <Up d={0.15} style={{ position: "relative", borderRadius: 18, padding: 2, background: `linear-gradient(90deg, ${p.b1}, ${p.b2}, ${p.b3}, ${p.b1})`, backgroundSize: "200% 100%", animation: isCanvas() ? undefined : "csShine 6s linear infinite" }}>
                        <div style={{ borderRadius: 16, background: "linear-gradient(180deg,#FFFFFF,#F6F6F8)", height: 108, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                            {p.logo ? <img src={img(p.logo)} alt="" style={{ height: 22, width: "auto" }} /> : null}
                            <div style={{ fontSize: m ? 20 : 24, color: "#111", letterSpacing: "-0.01em" }}>{p.center}</div>
                        </div>
                    </Up>
                    {!m ? <Arrows up color={p.line} /> : <div style={{ height: 16 }} />}
                    <div style={{ display: "grid", gridTemplateColumns: m ? "1fr" : "1fr 1fr", gap: 16 }}>
                        <Group title={p.t3} items={p.i3} tint="#EEF6EE" d={0.2} />
                        <Group title={p.t4} items={p.i4} tint="#EFEEFA" d={0.28} />
                    </div>
                </div>
            </div>
        </section>
    )
}
CSDiagram.defaultProps = { bg: "#FFFFFF", line: "#6B4BE0", b1: "#F2A65A", b2: "#C774E8", b3: "#6FB7F2", center: "AI Layer", t1: "Group 1", i1: "A, B", t2: "Group 2", i2: "C, D", t3: "Group 3", i3: "E, F", t4: "Group 4", i4: "G, H" }
addPropertyControls(CSDiagram, {
    logo: { type: ControlType.ResponsiveImage, title: "Center Logo" },
    center: { type: ControlType.String, title: "Center Text" },
    t1: { type: ControlType.String, title: "Group 1" }, i1: { type: ControlType.String, title: "Items 1", placeholder: "a, b, c" },
    t2: { type: ControlType.String, title: "Group 2" }, i2: { type: ControlType.String, title: "Items 2" },
    t3: { type: ControlType.String, title: "Group 3" }, i3: { type: ControlType.String, title: "Items 3" },
    t4: { type: ControlType.String, title: "Group 4" }, i4: { type: ControlType.String, title: "Items 4" },
    line: { type: ControlType.Color, title: "Lines" }, b1: { type: ControlType.Color, title: "Border 1" }, b2: { type: ControlType.Color, title: "Border 2" }, b3: { type: ControlType.Color, title: "Border 3" },
    bg: { type: ControlType.Color, title: "BG" },
})

/* ───────────────── WATERMARK + MONITOR ───────────────── */
export function CSWatermark(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    const c = isCanvas()
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
    const wy = useTransform(scrollYProgress, [0, 1], [80, -80])
    const my = useTransform(scrollYProgress, [0, 1], [60, -20])
    return (
        <section ref={ref} style={{ position: "relative", width: "100%", height: m ? 520 : 960, overflow: "hidden", background: `linear-gradient(180deg, ${p.bg} 0%, ${p.bg} 42%, ${p.band1} 62%, ${p.band2} 100%)`, fontFamily: FONT }}>
            <Fonts />
            <motion.div style={{ y: c ? 0 : wy, position: "absolute", left: 0, right: 0, top: m ? 70 : 120, textAlign: "center", fontSize: m ? 120 : 300, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, color: p.wordColor, whiteSpace: "nowrap" }}>{p.word}</motion.div>
            <motion.div style={{ y: c ? 0 : my, position: "absolute", left: "50%", top: m ? 150 : 210, x: "-50%", width: m ? "86%" : 940 }}>
                <motion.div initial={c ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1, ease: EASE }}>
                    <div style={{ background: "#0E0F12", borderRadius: m ? 12 : 18, padding: m ? 6 : 10, boxShadow: "0 50px 100px rgba(20,20,60,.35)" }}>
                        <div style={{ position: "relative", overflow: "hidden", aspectRatio: "16 / 10", borderRadius: m ? 8 : 10, background: `#F4F5F8 center / cover no-repeat url(${img(p.screen)})` }}>{p.video ? <LazyVideo src={p.video} /> : null}</div>
                    </div>
                    <div style={{ width: m ? 90 : 230, height: m ? 70 : 170, margin: "0 auto", background: "linear-gradient(90deg,#55565B,#B9BAC0 40%,#77787E)" }} />
                </motion.div>
            </motion.div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: m ? 24 : 40, background: "#0E0F12" }} />
        </section>
    )
}
CSWatermark.defaultProps = { word: "Brand", wordColor: "rgba(120,110,230,.14)", bg: "#FFFFFF", band1: "#B9C8FF", band2: "#2D5BD7" }
addPropertyControls(CSWatermark, {
    word: { type: ControlType.String, title: "Word" },
    screen: { type: ControlType.ResponsiveImage, title: "Screen" },
    video: { type: ControlType.String, title: "Video URL" },
    wordColor: { type: ControlType.Color, title: "Word Color" },
    band1: { type: ControlType.Color, title: "Band 1" }, band2: { type: ControlType.Color, title: "Band 2" }, bg: { type: ControlType.Color, title: "BG" },
})

/* ───────────────── MORE CASE STUDIES ───────────────── */
function MoreCard({ name, sub, logo, image, link, dark, d }: any) {
    return (
        <Up d={d}>
            <motion.a href={link || "#"} whileHover="h" initial="r" style={{ display: "block", position: "relative", height: 560, borderRadius: 16, overflow: "hidden", textDecoration: "none", background: dark ? "#0E0E10" : "#F1F2F4" }}>
                <motion.div variants={{ r: { scale: 1 }, h: { scale: 1.04 } }} transition={{ duration: 0.8, ease: EASE }} style={{ position: "absolute", inset: 0, background: `center / cover no-repeat url(${img(image)})` }} />
                <div style={{ position: "absolute", left: 24, right: 24, top: 24, display: "flex", alignItems: "center", gap: 12 }}>
                    {logo ? <img src={img(logo)} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover" }} /> : null}
                    <div>
                        <div style={{ fontSize: 17, fontWeight: 600, color: dark ? "#fff" : "#111" }}>{name}</div>
                        <div style={{ fontSize: 14, color: dark ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.55)", marginTop: 2 }}>{sub}</div>
                    </div>
                    <motion.span variants={{ r: { rotate: 0 }, h: { rotate: 45 } }} style={{ marginLeft: "auto", width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.06)", color: dark ? "#fff" : "#111", fontSize: 15 }}>↗</motion.span>
                </div>
            </motion.a>
        </Up>
    )
}
export function CSMore(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    return (
        <section ref={ref} style={{ width: "100%", padding: m ? "64px 16px" : "96px 40px", background: p.bg, fontFamily: FONT, boxSizing: "border-box" }}>
            <Fonts />
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
                <Up><h2 style={{ margin: 0, fontSize: m ? 34 : 48, fontWeight: 500, letterSpacing: "-0.03em", color: "#111" }}>{p.title1} <span style={{ color: "#9A9A9A" }}>{p.title2}</span></h2></Up>
                <Up d={0.08}><div style={{ fontSize: 14, color: "#555" }}>{p.sub}</div></Up>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: m ? "1fr" : "1fr 1fr", gap: 16 }}>
                <MoreCard name={p.n1} sub={p.s1} logo={p.l1} image={p.im1} link={p.k1} dark={p.d1} d={0} />
                <MoreCard name={p.n2} sub={p.s2} logo={p.l2} image={p.im2} link={p.k2} dark={p.d2} d={0.1} />
            </div>
        </section>
    )
}
CSMore.defaultProps = { bg: "#FFFFFF", title1: "More", title2: "case studies", sub: "", n1: "Project", s1: "", d1: false, n2: "Project", s2: "", d2: true }
addPropertyControls(CSMore, {
    title1: { type: ControlType.String, title: "Title 1" }, title2: { type: ControlType.String, title: "Title 2" }, sub: { type: ControlType.String, title: "Sub" },
    n1: { type: ControlType.String, title: "1 Name" }, s1: { type: ControlType.String, title: "1 Sub" }, l1: { type: ControlType.ResponsiveImage, title: "1 Logo" }, im1: { type: ControlType.ResponsiveImage, title: "1 Image" }, k1: { type: ControlType.Link, title: "1 Link" }, d1: { type: ControlType.Boolean, title: "1 Dark" },
    n2: { type: ControlType.String, title: "2 Name" }, s2: { type: ControlType.String, title: "2 Sub" }, l2: { type: ControlType.ResponsiveImage, title: "2 Logo" }, im2: { type: ControlType.ResponsiveImage, title: "2 Image" }, k2: { type: ControlType.Link, title: "2 Link" }, d2: { type: ControlType.Boolean, title: "2 Dark" },
    bg: { type: ControlType.Color, title: "BG" },
})
