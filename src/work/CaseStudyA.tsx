import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "./framer-preview.js"
import { motion, useScroll, useTransform, useInView, animate, useMotionValue } from "framer-motion"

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
    return (
        <motion.div style={style} initial={c ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount }} transition={{ duration: dur, ease: EASE, delay: d }}>
            {children}
        </motion.div>
    )
}
const img = (v: any) => (v && (v.src || v)) || ""

/* ───────────────── HERO ───────────────── */
export function CSHero(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    const c = isCanvas()
    const pad = m ? 20 : 40
    return (
        <section ref={ref} style={{ position: "relative", width: "100%", fontFamily: FONT, color: p.textColor, background: `linear-gradient(180deg, ${p.bgTop} 0%, ${p.bgMid} 55%, ${p.bgBottom} 100%)`, overflow: "hidden" }}>
            <Fonts />
            <div style={{ position: "absolute", left: "50%", top: "55%", width: "130%", height: 900, transform: "translate(-50%,-50%)", background: `radial-gradient(closest-side, ${p.glow}, transparent)`, pointerEvents: "none" }} />
            <div style={{ position: "relative", padding: `${m ? 96 : 110}px ${pad}px 0`, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", fontSize: 13, letterSpacing: "0.02em", textTransform: "uppercase" }}>
                <Up y={10} dur={0.6}><span style={{ opacity: 0.7 }}>Client name:</span>&nbsp;&nbsp;{p.clientName}</Up>
                <Up y={10} dur={0.6} d={0.08}><span style={{ opacity: 0.7 }}>Deliverables:</span>&nbsp;&nbsp;{p.deliverables}</Up>
            </div>
            <div style={{ position: "relative" }}>
            {(p.sideWord || p.sideImage) && !m && Math.min(p.sideSize, ((w - Math.min(980, w * 0.78)) / 2 - pad - 10) * 1.2) >= 60 ? (
                <motion.div
                    initial={c ? false : { opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}
                    style={{ position: "absolute", left: pad - 8, top: 56, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 1 }}
                >
                    {p.sideImage ? <img src={p.sideImage} alt={p.sideWord || ""} style={{ display: "block", width: Math.min(p.sideSize, ((w - Math.min(980, w * 0.78)) / 2 - pad - 10) * 1.2) * 0.9, height: "auto", opacity: p.sideOpacity }} /> : <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontSize: Math.min(p.sideSize, ((w - Math.min(980, w * 0.78)) / 2 - pad - 10) * 1.2), fontWeight: p.sideWeight, letterSpacing: "-0.035em", lineHeight: 0.85, color: p.sideColor, whiteSpace: "nowrap" }}>{p.sideWord}</span>}
                </motion.div>
            ) : null}
            <div style={{ position: "relative", perspective: 1800, display: "flex", justifyContent: "center", padding: `${m ? 40 : 56}px ${pad}px 0` }}>
                <motion.div
                    initial={c ? false : { opacity: 0, y: 80, rotateX: 22, rotateY: -8, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, rotateX: p.tiltX, rotateY: p.tiltY, scale: 1 }}
                    transition={{ duration: 1.4, ease: EASE, delay: 0.15 }}
                    style={{ width: m ? "100%" : "min(980px, 78%)", aspectRatio: "16 / 10", borderRadius: m ? 14 : 22, background: "#0b0f1a", padding: m ? 6 : 10, boxShadow: "0 60px 120px rgba(5,10,40,.45), 0 0 0 1px rgba(255,255,255,.08)", transformStyle: "preserve-3d" }}
                >
                    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: m ? 10 : 14, overflow: "hidden", background: `#F2F2F4 center / cover no-repeat url(${img(p.heroImage)})` }}>{p.heroVideo ? <LazyVideo src={p.heroVideo} /> : null}</div>
                </motion.div>
            </div>
            </div>
            {p.websiteUrl && !m ? (
                <div style={{ position: "absolute", right: pad, top: 0, bottom: 0, pointerEvents: "none", zIndex: 3 }}>
                    <div style={{ position: "sticky", top: "calc(100vh - 92px)", marginTop: m ? 520 : 760, pointerEvents: "auto" }}>
                        <a href={p.websiteUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 999, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.22)", backdropFilter: "blur(12px)", color: p.textColor, textDecoration: "none", fontSize: 14, fontWeight: 500 }}>
                            Visit website <span style={{ fontSize: 13 }}>↗</span>
                        </a>
                    </div>
                </div>
            ) : null}
            <div style={{ position: "relative", padding: `${m ? 48 : 72}px ${pad}px ${m ? 64 : 96}px`, maxWidth: 1440 }}>
                <Up y={30} dur={1}>
                    <h1 style={{ margin: 0, fontSize: m ? 28 : 46, lineHeight: 1.18, fontWeight: 500, letterSpacing: "-0.02em", maxWidth: 1240 }}>{p.statement}</h1>
                </Up>
                <div style={{ display: "grid", gridTemplateColumns: m ? "1fr" : "repeat(2, minmax(0, 420px))", gap: m ? 16 : 120, marginTop: m ? 28 : 56, fontSize: 15, lineHeight: 1.6, opacity: 0.9 }}>
                    <Up d={0.05}>{p.col1}</Up>
                    <Up d={0.15}>{p.col2}</Up>
                </div>
                {p.websiteUrl && m ? (
                    <a href={p.websiteUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 28, padding: "10px 16px", borderRadius: 999, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.22)", color: p.textColor, textDecoration: "none", fontSize: 14, fontWeight: 500 }}>Visit website <span>↗</span></a>
                ) : null}
            </div>
        </section>
    )
}
CSHero.defaultProps = { clientName: "Client", deliverables: "Product design", statement: "Statement", col1: "", col2: "", websiteUrl: "", textColor: "#fff", bgTop: "#0A1330", bgMid: "#17307A", bgBottom: "#2D5BD7", glow: "rgba(120,160,255,.55)", tiltX: 8, tiltY: -10, sideWord: "", sideSize: 150, sideColor: "rgba(255,255,255,0.92)", sideWeight: 700, sideImage: "", sideOpacity: 0.3 }
addPropertyControls(CSHero, {
    clientName: { type: ControlType.String, title: "Client" },
    deliverables: { type: ControlType.String, title: "Deliverables" },
    heroImage: { type: ControlType.ResponsiveImage, title: "Hero Image" },
    heroVideo: { type: ControlType.String, title: "Hero Video URL" },
    statement: { type: ControlType.String, title: "Statement", displayTextArea: true },
    col1: { type: ControlType.String, title: "Column 1", displayTextArea: true },
    col2: { type: ControlType.String, title: "Column 2", displayTextArea: true },
    websiteUrl: { type: ControlType.String, title: "Website URL" },
    textColor: { type: ControlType.Color, title: "Text" },
    bgTop: { type: ControlType.Color, title: "BG Top" },
    bgMid: { type: ControlType.Color, title: "BG Mid" },
    bgBottom: { type: ControlType.Color, title: "BG Bottom" },
    glow: { type: ControlType.Color, title: "Glow" },
    tiltX: { type: ControlType.Number, title: "Tilt X", min: -30, max: 30 },
    tiltY: { type: ControlType.Number, title: "Tilt Y", min: -30, max: 30 },
    sideWord: { type: ControlType.String, title: "Side Word" },
    sideSize: { type: ControlType.Number, title: "Side Size", min: 40, max: 300 },
    sideColor: { type: ControlType.Color, title: "Side Color" },
    sideWeight: { type: ControlType.Number, title: "Side Weight", min: 100, max: 900, step: 100 },
    sideImage: { type: ControlType.Image, title: "Side Image" },
    sideOpacity: { type: ControlType.Number, title: "Side Opacity", min: 0, max: 1, step: 0.05 },
})

/* ───────────────── INTRO: floating cards + 3 info cards ───────────────── */
function FloatCard({ side, title, rows, accent, progress }: any) {
    const c = isCanvas()
    const range = side === "left" ? [10, -10] : [-18, 18]
    const py = useTransform(progress, [0, 1], range)
    const dir = side === "left" ? -1 : 1
    return (
        <motion.div style={{ y: c ? 0 : py }}>
            <motion.div
                initial={c ? false : { opacity: 0, x: 72 * dir, rotate: 5.1 * dir }}
                whileInView={{ opacity: 1, x: 0, rotate: side === "left" ? -5.1 : 6.1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1, ease: EASE }}
                style={{ width: side === "left" ? 290 : 330, background: "#fff", borderRadius: 18, border: "1px solid #ECECEC", boxShadow: "0 30px 60px rgba(17,24,39,.10)", padding: 18, fontFamily: FONT }}
            >
                <motion.div initial={c ? false : "h"} whileInView="s" viewport={{ once: true, amount: 0.3 }} variants={{ s: { transition: { staggerChildren: 0.06, delayChildren: 0.35 } } }}>
                    <motion.div variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }} style={{ fontSize: 14, fontWeight: 600, color: "#111", marginBottom: 12 }}>{title}</motion.div>
                    {rows.map((r: string, i: number) => {
                        const [k, v, ok] = r.split("|")
                        return (
                            <motion.div key={i} variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 0", borderTop: i ? "1px solid #F1F1F1" : "none", fontSize: 13 }}>
                                <span style={{ color: "#555" }}>{k}</span>
                                <span style={{ color: ok ? accent : "#111", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>
                                    {ok ? <span style={{ width: 6, height: 6, borderRadius: 3, background: accent }} /> : null}{v}
                                </span>
                            </motion.div>
                        )
                    })}
                </motion.div>
            </motion.div>
        </motion.div>
    )
}
export function CSIntro(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 1000
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
    const L = (p.leftRows || []) as string[], R = (p.rightRows || []) as string[]
    const cards = [[p.c1Title, p.c1Body], [p.c2Title, p.c2Body], [p.c3Title, p.c3Body]]
    return (
        <section ref={ref} style={{ position: "relative", width: "100%", boxSizing: "border-box", background: p.bg, fontFamily: FONT, padding: m ? "72px 16px 16px" : "110px 16px 16px", overflow: "hidden" }}>
            <Fonts />
            {!m ? (
                <>
                    <div style={{ position: "absolute", left: -12, top: 110 }}><FloatCard side="left" title={p.leftTitle} rows={L} accent={p.accent} progress={scrollYProgress} /></div>
                    <div style={{ position: "absolute", right: -60, top: 190 }}><FloatCard side="right" title={p.rightTitle} rows={R} accent={p.accent} progress={scrollYProgress} /></div>
                </>
            ) : null}
            <div style={{ position: "relative", textAlign: "center", maxWidth: 820, margin: "0 auto" }}>
                {p.eyebrow ? (
                    <Up y={12}><span style={{ display: "inline-block", padding: "6px 14px", borderRadius: 999, border: "1px solid #ECECEC", background: "#fff", fontSize: 13, color: "#444" }}>{p.eyebrow}</span></Up>
                ) : null}
                <Up d={0.05}>
                    <h2 style={{ margin: "22px 0 0", fontSize: m ? 34 : 52, lineHeight: 1.08, fontWeight: 600, letterSpacing: "-0.03em", color: "#0B0F19" }}>
                        {p.headline1}<br />
                        <span style={{ backgroundImage: `linear-gradient(90deg, ${p.g1}, ${p.g2}, ${p.g3})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{p.headline2}</span>
                    </h2>
                </Up>
                <Up d={0.12}><p style={{ margin: "22px auto 0", maxWidth: 620, fontSize: 17, lineHeight: 1.6, color: "#111", opacity: 0.7 }}>{p.sub}</p></Up>
            </div>
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: m ? "1fr" : "repeat(3, 1fr)", gap: 16, marginTop: m ? 56 : 140 }}>
                {cards.map(([t, b], i) => (
                    <Up key={i} d={i * 0.1} style={{ ...CARD, padding: m ? 24 : 40, minHeight: m ? 0 : 268, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
                        <div style={{ fontSize: 22, fontWeight: 500, color: "#0B0F19", letterSpacing: "-0.01em" }}>{t}</div>
                        <div style={{ fontSize: 17, lineHeight: 1.55, color: "#333" }}>{b}</div>
                    </Up>
                ))}
            </div>
        </section>
    )
}
CSIntro.defaultProps = { bg: "#FFFFFF", accent: "#2D5BD7", g1: "#2D5BD7", g2: "#7A5CFF", g3: "#F06A3C", eyebrow: "", headline1: "Headline", headline2: "Gradient line", sub: "", leftTitle: "Card", leftRows: [], rightTitle: "Card", rightRows: [], c1Title: "About Client", c1Body: "", c2Title: "Problem Statement", c2Body: "", c3Title: "Our Solution", c3Body: "" }
addPropertyControls(CSIntro, {
    eyebrow: { type: ControlType.String, title: "Eyebrow" },
    headline1: { type: ControlType.String, title: "Headline 1" },
    headline2: { type: ControlType.String, title: "Headline 2" },
    sub: { type: ControlType.String, title: "Sub", displayTextArea: true },
    leftTitle: { type: ControlType.String, title: "Left Card" },
    leftRows: { type: ControlType.Array, title: "Left Rows", control: { type: ControlType.String, placeholder: "Label|Value|ok" } },
    rightTitle: { type: ControlType.String, title: "Right Card" },
    rightRows: { type: ControlType.Array, title: "Right Rows", control: { type: ControlType.String, placeholder: "Label|Value|ok" } },
    c1Title: { type: ControlType.String, title: "Card 1" }, c1Body: { type: ControlType.String, title: "Card 1 Body", displayTextArea: true },
    c2Title: { type: ControlType.String, title: "Card 2" }, c2Body: { type: ControlType.String, title: "Card 2 Body", displayTextArea: true },
    c3Title: { type: ControlType.String, title: "Card 3" }, c3Body: { type: ControlType.String, title: "Card 3 Body", displayTextArea: true },
    bg: { type: ControlType.Color, title: "BG" }, accent: { type: ControlType.Color, title: "Accent" },
    g1: { type: ControlType.Color, title: "Grad 1" }, g2: { type: ControlType.Color, title: "Grad 2" }, g3: { type: ControlType.Color, title: "Grad 3" },
})

/* ───────────────── BENTO: logo / quote / gauge ───────────────── */
function Gauge({ value, color }: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const inView = useInView(ref, { once: true, amount: 0.5 })
    const mv = useMotionValue(isCanvas() ? value : 0)
    const [n, setN] = React.useState(isCanvas() ? value : 0)
    React.useEffect(() => { if (inView) { const a = animate(mv, value, { duration: 1.6, ease: EASE, onUpdate: (v) => setN(v) }); return () => a.stop() } }, [inView, value])
    const ang = -90 + (n / 100) * 180
    const arc = (a0: number, a1: number) => {
        const r = 70, cx = 90, cy = 90, p0 = [cx + r * Math.cos((Math.PI * a0) / 180), cy + r * Math.sin((Math.PI * a0) / 180)], p1 = [cx + r * Math.cos((Math.PI * a1) / 180), cy + r * Math.sin((Math.PI * a1) / 180)]
        return `M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`
    }
    return (
        <div ref={ref}>
            <svg width="180" height="100" viewBox="0 0 180 100">
                <path d={arc(180, 236)} stroke="#F2728C" strokeWidth="22" fill="none" />
                <path d={arc(240, 290)} stroke="#F39A4A" strokeWidth="22" fill="none" />
                <path d={arc(294, 360)} stroke={color} strokeWidth="22" fill="none" />
                <g transform={`rotate(${ang} 90 90)`}><path d="M90 90 L90 34" stroke="#C9D6F5" strokeWidth="6" strokeLinecap="round" /></g>
                <circle cx="90" cy="90" r="14" fill="#E9EFFD" /><circle cx="90" cy="90" r="5" fill="#fff" />
            </svg>
        </div>
    )
}
export function CSBento(p: any) {
    const ref = React.useRef<HTMLDivElement>(null)
    const w = useWidth(ref)
    const m = w < 810
    return (
        <section ref={ref} style={{ width: "100%", padding: "0 16px 16px", background: p.bg, fontFamily: FONT, boxSizing: "border-box" }}>
            <Fonts />
            <Up style={{ ...CARD, height: m ? 240 : 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <motion.img src={img(p.logo)} alt="" initial={isCanvas() ? false : { opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 }} style={{ height: m ? 64 : 110, width: "auto", display: "block" }} />
            </Up>
            <div style={{ display: "grid", gridTemplateColumns: m ? "1fr" : "1fr 1fr", gap: 16, marginTop: 16 }}>
                <Up style={{ borderRadius: 16, minHeight: m ? 320 : 438, padding: m ? 24 : 32, display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#fff", background: `linear-gradient(160deg, ${p.qTop}, ${p.qBottom})`, position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(100deg, rgba(255,255,255,.07) 0 60px, rgba(255,255,255,0) 60px 140px)", pointerEvents: "none" }} />
                    <div style={{ position: "relative", fontSize: m ? 22 : 28, lineHeight: 1.3, fontWeight: 500, letterSpacing: "-0.01em" }}>{p.quote}</div>
                    <div style={{ position: "relative" }}>
                        <div style={{ fontSize: 18, fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 15, opacity: 0.85, marginTop: 4 }}>{p.role}</div>
                    </div>
                </Up>
                <Up d={0.1} style={{ ...CARD, minHeight: m ? 320 : 438, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
                    <div style={{ background: "#fff", border: "1px solid #EDEDED", borderRadius: 26, padding: "28px 44px", textAlign: "center", width: "min(100%, 326px)", boxSizing: "border-box" }}>
                        <div style={{ fontSize: 22, color: "#333", marginBottom: 14 }}>{p.metricLabel}</div>
                        <div style={{ display: "flex", justifyContent: "center" }}><Gauge value={p.gauge} color={p.gaugeColor} /></div>
                        <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.02em", color: "#0B0F19", marginTop: 6 }}>{p.metricValue}</div>
                    </div>
                </Up>
            </div>
        </section>
    )
}
CSBento.defaultProps = { bg: "#FFFFFF", quote: "“Quote”", name: "Name", role: "Role", metricLabel: "Metric", metricValue: "—", gauge: 72, gaugeColor: "#3FB950", qTop: "#5C86F0", qBottom: "#1F3FB3" }
addPropertyControls(CSBento, {
    logo: { type: ControlType.ResponsiveImage, title: "Logo" },
    quote: { type: ControlType.String, title: "Quote", displayTextArea: true },
    name: { type: ControlType.String, title: "Name" },
    role: { type: ControlType.String, title: "Role" },
    metricLabel: { type: ControlType.String, title: "Metric Label" },
    metricValue: { type: ControlType.String, title: "Metric Value" },
    gauge: { type: ControlType.Number, title: "Gauge %", min: 0, max: 100 },
    gaugeColor: { type: ControlType.Color, title: "Gauge Color" },
    qTop: { type: ControlType.Color, title: "Quote Top" },
    qBottom: { type: ControlType.Color, title: "Quote Bottom" },
    bg: { type: ControlType.Color, title: "BG" },
})
