import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from 'framer-motion'
import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react'

const CHAR_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><'
const HERO_VIDEO = 'https://d9z4z4alipk92.cloudfront.net/webvid1main.mov'
const SECOND_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_092455_089c54f8-3b03-4966-9df1-e9746063d0ef.mp4'
const METRICS_VIDEO = 'https://d9z4z4alipk92.cloudfront.net/webvid3.mov'
const TECH_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_095750_32a52ce0-2005-45c9-9093-41f03fde9530.mp4'
const FOOTER_VIDEO = 'https://d9z4z4alipk92.cloudfront.net/webvid1.mov'

function randomChar() {
  return CHAR_SET[Math.floor(Math.random() * CHAR_SET.length)]
}

function ScrambleIn({ text, delay, triggered }: { text: string; delay: number; triggered: boolean }) {
  const [displayText, setDisplayText] = useState('\u00A0')

  useEffect(() => {
    if (!triggered) {
      setDisplayText('\u00A0')
      return
    }

    let iteration = 0
    const timer = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        const next = text
          .split('')
          .map((char, i) => {
            if (char === ' ') return ' '
            if (i < Math.floor(iteration)) return text[i]
            if (i < iteration + 3) return randomChar()
            return ''
          })
          .join('')
        setDisplayText(next)
        iteration += 0.5

        if (iteration >= text.length + 3) {
          clearInterval(interval)
          setDisplayText(text)
        }
      }, 25)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [text, delay, triggered])

  return <>{displayText}</>
}

function ScrambleText({
  text,
  isHovered,
  className,
}: {
  text: string
  isHovered: boolean
  className?: string
}) {
  const [displayText, setDisplayText] = useState(text)

  useEffect(() => {
    if (!isHovered) {
      setDisplayText(text)
      return
    }

    let frame = 0
    const interval = window.setInterval(() => {
      const revealIndex = Math.floor(frame / 4)
      const next = text
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' '
          if (i < revealIndex) return text[i]
          return randomChar()
        })
        .join('')
      setDisplayText(next)
      frame += 1

      if (revealIndex > text.length) {
        clearInterval(interval)
        setDisplayText(text)
      }
    }, 25)

    return () => clearInterval(interval)
  }, [isHovered, text])

  return <span className={className}>{displayText}</span>
}

function SynapseXLogo({ className }: { className?: string }) {
  const path =
    'M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z'
  return (
    <svg viewBox="-50 -50 100 100" className={className} fill="currentColor" aria-hidden="true">
      {[0, 90, 180, 270].map((rotation) => (
        <g key={rotation} transform={`rotate(${rotation})`}>
          <path d={path} />
        </g>
      ))}
    </svg>
  )
}

function SquashHamburger({ open, mobile = false }: { open: boolean; mobile?: boolean }) {
  const width = mobile ? 15 : 18
  const height = mobile ? 10 : 12
  const barHeight = mobile ? 1.2 : 1.5

  return (
    <div className="relative" style={{ width, height }}>
      <motion.span
        className="absolute left-0 right-0 rounded-full bg-white"
        style={{ height: barHeight, top: 0 }}
        animate={open ? { rotate: 45, y: (height - barHeight) / 2 } : { rotate: 0, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
      <motion.span
        className="absolute left-0 right-0 rounded-full bg-white"
        style={{ height: barHeight, top: (height - barHeight) / 2 }}
        animate={open ? { opacity: 0, scaleX: 0.6 } : { opacity: 1, scaleX: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
      <motion.span
        className="absolute left-0 right-0 rounded-full bg-white"
        style={{ height: barHeight, bottom: 0 }}
        animate={open ? { rotate: -45, y: -(height - barHeight) / 2 } : { rotate: 0, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
    </div>
  )
}

function HoverScramble({ text, className }: { text: string; className?: string }) {
  const [isHovered, setIsHovered] = useState(false)
  return (
    <span onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <ScrambleText text={text} isHovered={isHovered} className={className} />
    </span>
  )
}

function App() {
  const [entranceComplete, setEntranceComplete] = useState(false)
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const secondSectionRef = useRef<HTMLElement>(null)
  const pendingDeltaRef = useRef(0)
  const seekingRef = useRef(false)

  useEffect(() => {
    const timeout = window.setTimeout(() => setEntranceComplete(true), 800)
    return () => clearTimeout(timeout)
  }, [])

  const { scrollYProgress } = useScroll({
    target: secondSectionRef,
    offset: ['start end', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 15, damping: 32, mass: 1.8 })
  const yScale = useTransform(smoothProgress, [0, 1], [60, -120])
  const cinematicOpacity = useTransform(smoothProgress, [0.05, 0.25], [0, 1])
  const cinematicTransform = useMotionTemplate`perspective(400px) rotateX(24deg) translateY(${yScale}px) translateZ(15px)`

  const metrics = useMemo(
    () => [
      { value: '50k+', label: 'Follower count' },
      { value: '50M+', label: 'Views generated' },
    ],
    [],
  )

  const latestReels = useMemo(
    () => [
      {
        permalink: 'https://www.instagram.com/p/DZzdqrcAKM_/',
        embedUrl: 'https://www.instagram.com/p/DZzdqrcAKM_/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DRFP_1PjD8J/',
        embedUrl: 'https://www.instagram.com/reel/DRFP_1PjD8J/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DHI4R_6sHlu/',
        embedUrl: 'https://www.instagram.com/reel/DHI4R_6sHlu/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DPIsvp0jHVm/',
        embedUrl: 'https://www.instagram.com/reel/DPIsvp0jHVm/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DY-Q8suMpbh/',
        embedUrl: 'https://www.instagram.com/reel/DY-Q8suMpbh/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DWg-RnkDAyv/',
        embedUrl: 'https://www.instagram.com/reel/DWg-RnkDAyv/embed',
      },
      {
        permalink: 'https://www.instagram.com/reel/DXCd5ScjNX9/',
        embedUrl: 'https://www.instagram.com/reel/DXCd5ScjNX9/embed',
      },
    ],
    [],
  )

  const slidingReels = useMemo(() => [...latestReels, ...latestReels], [latestReels])
  const partnerBrands = useMemo(
    () => [
      { name: 'Dari Mooch', logo: '/brands/dari-mooch.webp' },
      { name: 'WPS Office', logo: '/brands/wps-office.png' },
      { name: 'Hypervail', logo: '/brands/hypervail.png' },
      { name: 'PakWheels', logo: '/brands/pakwheels.png' },
      { name: 'Zero Lifestyle', logo: '/brands/zero-lifestyle.png' },
      { name: 'Mintree', logo: '/brands/mintree.jpg' },
      { name: 'Numero eSIM', logo: '/brands/numero-esim.png' },
      { name: 'Rare Sense', logo: '/brands/raresense.jpeg' },
      { name: 'LearnOBots', logo: '/brands/learnobots.webp' },
    ],
    [],
  )
  const slidingBrands = useMemo(() => [...partnerBrands, ...partnerBrands], [partnerBrands])

  const processSeekQueue = () => {
    const video = heroVideoRef.current
    if (!video || video.readyState < 1 || seekingRef.current) return
    const delta = pendingDeltaRef.current
    if (Math.abs(delta) < 0.01) return
    pendingDeltaRef.current = 0
    const nextTime = Math.min(Math.max(video.currentTime + delta / 120, 0), video.duration || 0)
    seekingRef.current = true
    video.currentTime = nextTime
  }

  const handleHeroMouseMove = (event: MouseEvent<HTMLElement>) => {
    pendingDeltaRef.current += event.movementX * 0.8
    processSeekQueue()
  }

  const handleHeroSeeked = () => {
    seekingRef.current = false
    processSeekQueue()
  }

  const scrollToSection = (multiplier: number) => {
    window.scrollTo({
      top: window.innerHeight * multiplier,
      behavior: 'smooth',
    })
    setDesktopMenuOpen(false)
    setMobileMenuOpen(false)
  }

  return (
    <div style={{ fontFamily: '"Space Mono", monospace' }} className="bg-black text-white">
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: entranceComplete ? 1 : 0 }}
        transition={{ duration: 0.8 }}
        className="fixed top-0 z-50 flex h-20 w-full items-center justify-between px-4 sm:px-6 md:px-8"
      >
        <div className="hidden sm:flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.22)' }}
            whileTap={{ scale: 0.98 }}
            className={`h-12 items-center gap-2 rounded-[14px] bg-white/15 px-5 backdrop-blur-md ${
              desktopMenuOpen ? 'hidden md:flex' : 'flex'
            }`}
          >
            <SynapseXLogo className="h-[18px] w-[18px] text-white" />
            <span className="text-[16px] font-medium tracking-tight text-white">Hassan Mazari</span>
          </motion.button>
          <motion.div
            animate={{ width: desktopMenuOpen ? 430 : 48 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="flex h-12 items-center overflow-hidden rounded-[14px] bg-white/15 backdrop-blur-md"
          >
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setDesktopMenuOpen((prev) => !prev)}
              className={`flex items-center justify-center transition ${
                desktopMenuOpen
                  ? 'ml-1.5 h-9 w-9 rounded-[11px] bg-white/10 hover:bg-white/20'
                  : 'h-12 w-12 rounded-[14px]'
              }`}
            >
              <SquashHamburger open={desktopMenuOpen} />
            </button>
            {desktopMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                className="ml-4 flex items-center gap-5"
              >
                <button
                  onClick={() => scrollToSection(1)}
                  className="text-[16px] font-normal text-white/85 transition hover:text-white"
                  type="button"
                >
                  <HoverScramble text="About" />
                </button>
                <button
                  onClick={() => scrollToSection(2)}
                  className="text-[16px] font-normal text-white/85 transition hover:text-white"
                  type="button"
                >
                  <HoverScramble text="Metrics" />
                </button>
                <button
                  onClick={() => scrollToSection(4)}
                  className="text-[16px] font-normal text-white/85 transition hover:text-white"
                  type="button"
                >
                  <HoverScramble text="Reels" />
                </button>
                <button
                  onClick={() => scrollToSection(3)}
                  className="text-[16px] font-normal text-white/85 transition hover:text-white"
                  type="button"
                >
                  <HoverScramble text="Partnerships" />
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>

        <div className="sm:hidden flex w-full items-center gap-2">
          <motion.div
            animate={{ width: mobileMenuOpen ? 0 : 'auto', opacity: mobileMenuOpen ? 0 : 1 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="overflow-hidden"
          >
            <button className="flex h-9 items-center gap-1.5 rounded-[10px] bg-white/15 px-3 backdrop-blur-md">
              <SynapseXLogo className="h-[14px] w-[14px] text-white" />
              <span className="whitespace-nowrap text-[13px] tracking-tight text-white">Hassan Mazari</span>
            </button>
          </motion.div>
          <motion.div
            animate={{ width: mobileMenuOpen ? '100%' : 36 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="flex h-9 items-center overflow-hidden rounded-[10px] bg-white/15 backdrop-blur-md"
          >
            <button
              type="button"
              aria-label="Toggle menu"
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
                mobileMenuOpen ? 'bg-white/10 hover:bg-white/20' : ''
              }`}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <SquashHamburger open={mobileMenuOpen} mobile />
            </button>
            {mobileMenuOpen && (
              <div className="ml-3 flex items-center gap-3">
                <button
                  onClick={() => scrollToSection(1)}
                  className="text-[13px] text-white/85"
                  type="button"
                >
                  <HoverScramble text="About" />
                </button>
                <button
                  onClick={() => scrollToSection(2)}
                  className="text-[13px] text-white/85"
                  type="button"
                >
                  <HoverScramble text="Metrics" />
                </button>
                <button
                  onClick={() => scrollToSection(4)}
                  className="text-[13px] text-white/85"
                  type="button"
                >
                  <HoverScramble text="Reels" />
                </button>
                <button
                  onClick={() => scrollToSection(3)}
                  className="text-[13px] text-white/85"
                  type="button"
                >
                  <HoverScramble text="Partners" />
                </button>
              </div>
            )}
          </motion.div>
        </div>




        <div className="ml-auto flex shrink-0 flex-col items-end justify-center gap-2 translate-y-4">
          <motion.a
            whileHover={{ scale: 1.03, backgroundColor: '#e2e2e6' }}
            whileTap={{ scale: 0.97 }}
            href="https://www.instagram.com/thyhassanmazari"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 sm:h-12 items-center rounded-full bg-white px-3.5 sm:px-6 text-black"
          >
            <i className="bi bi-instagram text-[13px] sm:text-[15px]" aria-hidden="true" />
            <span className="ml-2 text-[13px] sm:text-[16px] font-medium">
              <HoverScramble text="Instagram" />
            </span>
          </motion.a>
          <motion.button
            whileHover={{ scale: 1.03, backgroundColor: 'rgba(255,255,255,0.22)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => scrollToSection(3)}
            className="inline-flex h-8 sm:h-10 items-center rounded-full border border-white/25 bg-white/10 px-3 sm:px-5 text-[11px] sm:text-[13px] text-white backdrop-blur-md"
            type="button"
          >
            <HoverScramble text="Work with me" />
          </motion.button>
        </div>
      </motion.nav>

      <section
        onMouseMove={handleHeroMouseMove}
        className="relative h-screen h-[100dvh] overflow-hidden"
      >
        <video
          ref={heroVideoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={HERO_VIDEO}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => {
            if (heroVideoRef.current) {
              heroVideoRef.current.currentTime = 0
              heroVideoRef.current.pause()
            }
          }}
          onSeeked={handleHeroSeeked}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-5" />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-[50px] select-none text-center font-['Anton_SC'] text-[clamp(120px,30vw,521px)] uppercase leading-none tracking-[-4px] text-transparent opacity-10 [background-clip:text] [background-image:radial-gradient(circle,rgba(142,127,148,0)_0%,#8E7F94_70%)]"
        >
          TRANSCENDENCE
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: entranceComplete ? 1 : 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 flex h-full flex-col px-4 pb-8 pt-20 sm:px-6 sm:pb-12 sm:pt-24 md:px-8"
        >
          <div className="flex-1" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-4">
              <h1 className="text-[clamp(40px,10vw,100px)] font-light leading-[0.95] tracking-[-0.03em] text-white">
                <ScrambleIn text="Hassan" delay={200} triggered={entranceComplete} />
                <br />
                <ScrambleIn text="Mazari" delay={500} triggered={entranceComplete} />
              </h1>
              <motion.p
                initial={{ y: 25, opacity: 0 }}
                animate={{ y: entranceComplete ? 0 : 25, opacity: entranceComplete ? 1 : 0 }}
                transition={{ duration: 0.9, ease: [0.215, 0.61, 0.355, 1], delay: 0.2 }}
                className="max-w-sm text-[13px] leading-relaxed text-white/60 sm:text-[15px]"
              >
                I am Hassan Mazari, an AI content creator building cinematic storytelling at the
                intersection of human emotion and machine intelligence. I create adaptive
                short-form narratives, visual systems, and branded concepts designed to make AI
                feel both measurable and deeply human.
              </motion.p>
            </div>
            <div>
              <h1 className="text-left text-[clamp(40px,10vw,100px)] font-light leading-[0.95] tracking-[-0.03em] text-white md:text-right">
                <ScrambleIn text="AI & Tech" delay={700} triggered={entranceComplete} />
                <br />
                <ScrambleIn text="Content" delay={1000} triggered={entranceComplete} />
              </h1>
              <p className="mt-2 text-left text-[10px] tracking-[0.16em] text-white/65 md:text-right">
                @thyhassanmazari
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <section ref={secondSectionRef} className="relative h-screen h-[100dvh] overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={SECOND_VIDEO}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-x-0 top-0 z-10 h-[180px] bg-gradient-to-b from-[#010103] to-transparent" />
        <div className="relative z-20 flex h-full items-center justify-center px-6 sm:px-12">
          <motion.p
            style={{ transform: cinematicTransform, opacity: cinematicOpacity }}
            className="max-w-5xl select-none text-center font-normal leading-[1.35] tracking-[-0.02em] text-white text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px]"
          >
            I tell stories about tech and AI that connect with how people actually think and feel. I
            take complex tools and turn them into clean, engaging videos. Information becomes a real
            story, and every frame is built to hold attention from start to finish.
          </motion.p>
        </div>
      </section>

      <section className="relative min-h-screen overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={METRICS_VIDEO}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-32 pt-32">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.2 }}
            className="mb-20 text-center text-[13px] uppercase tracking-[0.2em] text-white sm:text-[14px]"
          >
            Performance Metrics
          </motion.p>
          <div className="grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-8">
            {metrics.map((metric, index) => (
              <motion.div
                key={metric.label}
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: index * 0.15 }}
                className="text-center"
              >
                <p className="text-[clamp(48px,10vw,96px)] font-light leading-none tracking-[-0.04em] text-white">
                  {metric.value}
                </p>
                <p className="mt-4 text-[13px] tracking-wide text-white sm:text-[15px]">
                  {metric.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative min-h-screen overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={TECH_VIDEO}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-20 sm:px-10 md:px-14">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/45 sm:text-[12px]">
              Partnerships and collaborations
            </p>
            <p className="mt-2 text-[12px] text-white/55 sm:text-[13px]">(brands I&apos;ve worked with)</p>
          </div>

          <div className="relative left-1/2 mt-7 w-[calc(100vw-16px)] -translate-x-1/2 overflow-hidden rounded-[18px] bg-white py-3 px-2 sm:w-[calc(100vw-40px)] sm:rounded-[24px] sm:px-4">
            <motion.div
              className="flex w-max gap-8 sm:gap-10"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 36, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}
            >
              {slidingBrands.map((brand, index) => (
                <div
                  key={`${brand.name}-${index}`}
                  className="flex h-[84px] w-[172px] shrink-0 items-center justify-center p-1 sm:h-[96px] sm:w-[204px]"
                >
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-full w-full object-contain drop-shadow-[0_6px_20px_rgba(0,0,0,0.55)]"
                    loading="lazy"
                  />
                </div>
              ))}
            </motion.div>
          </div>

          <h2 className="mx-auto mt-14 max-w-5xl text-center font-['Anton_SC'] text-[clamp(34px,6vw,78px)] leading-[1.02] tracking-tight text-white">
            Most creators talk about the latest AI tools. I show you how to actually grow with
            them.
          </h2>

          <div className="mx-auto mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              { label: 'Instagram', icon: 'bi bi-instagram', href: 'https://www.instagram.com/thyhassanmazari' },
              {
                label: 'TikTok',
                icon: 'bi bi-tiktok',
                href: 'https://www.tiktok.com/@thyhassanmazari?is_from_webapp=1&sender_device=pc',
              },
              {
                label: 'LinkedIn',
                icon: 'bi bi-linkedin',
                href: 'https://www.linkedin.com/in/hassan-mazari-626981285/',
              },
              { label: 'YouTube', icon: 'bi bi-youtube', href: 'https://www.youtube.com/@thyhassanmazari' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-[13px] text-white/90 backdrop-blur-md transition hover:bg-white/20 sm:h-12 sm:text-[14px]"
              >
                <i className={item.icon} aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="mx-auto mt-10 grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
            {['Book a consultation call', 'Collaborate with me'].map((cta) => (
              <a
                key={cta}
                href="mailto:hello@thyhassanmazari.tech"
                className="group rounded-2xl border border-white/20 bg-gradient-to-br from-white/[0.12] to-white/[0.06] p-6 text-center backdrop-blur-md transition hover:from-white/[0.2] hover:to-white/[0.1]"
              >
                <p className="text-[16px] font-normal text-white sm:text-[18px]">{cta}</p>
                <p className="mt-2 text-[12px] text-white/60">hello@thyhassanmazari.tech</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="min-h-screen overflow-hidden bg-black px-6 py-24">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 1 }}
          className="mx-auto max-w-6xl text-center"
        >
          <p className="mb-8 text-[13px] uppercase tracking-[0.2em] text-white/40 sm:text-[14px]">
            Latest Reels
          </p>
          <h2 className="text-[clamp(20px,3.8vw,36px)] font-light leading-[1.2] tracking-[-0.01em] text-white">
            Smart AI ideas & guides, broken down for you
          </h2>
        </motion.div>

        <div className="relative mt-16 overflow-hidden">
          <motion.div
            className="flex w-max gap-6"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 45, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}
          >
            {slidingReels.map((reel, index) => (
              <div key={`${reel.permalink}-${index}`} className="w-[280px] shrink-0 sm:w-[320px]">
                <div className="relative overflow-hidden rounded-[30px] border border-white/15 bg-black shadow-[0_20px_45px_rgba(0,0,0,0.55)]">
                  <div className="relative aspect-[9/16] overflow-hidden">
                    <iframe
                      src={`${reel.embedUrl}?autoplay=1&muted=1&playsinline=1&loop=1&captioned=0`}
                      title={`instagram-reel-${index}`}
                      className="absolute left-1/2 top-1/2 h-[152%] w-[152%] -translate-x-1/2 -translate-y-[52%] bg-black"
                      allowFullScreen
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" />
                    <p className="pointer-events-none absolute left-4 top-4 text-[20px] italic tracking-tight text-white/95">
                      Reels
                    </p>
                    <div className="pointer-events-none absolute right-4 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 text-white/90">
                      <i className="bi bi-heart text-[22px]" aria-hidden="true" />
                      <i className="bi bi-chat text-[22px]" aria-hidden="true" />
                      <i className="bi bi-send text-[22px]" aria-hidden="true" />
                      <i className="bi bi-three-dots text-[20px]" aria-hidden="true" />
                    </div>
                    <div className="pointer-events-none absolute bottom-5 left-4 right-4">
                      <p className="text-[12px] text-white/90">@thyhassanmazari</p>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-white/80">
                        AI & tech storytelling reel
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#ff6e3a]">Instagram</span>
                </div>
                <a
                  href={reel.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block px-1 text-[11px] text-white/45"
                >
                  Open reel
                </a>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <footer className="overflow-hidden bg-black">
        <div className="flex min-h-[400px] flex-col md:flex-row">
          <div className="h-[300px] w-full md:h-auto md:w-1/2">
            <video
              className="h-full w-full object-cover"
              src={FOOTER_VIDEO}
              autoPlay
              muted
              loop
              playsInline
            />
          </div>
          <div className="flex flex-1 flex-col justify-between p-10 sm:p-16">
            <div>
              <div className="mb-8 flex items-center gap-2">
                <SynapseXLogo className="h-[18px] w-[18px] text-white/70" />
                <p className="text-[15px] font-medium tracking-tight text-white/70">Hassan Mazari</p>
              </div>
              <p className="max-w-xl text-[14px] leading-relaxed text-white/40 sm:text-[15px]">
                Hassan Mazari is an AI and Tech content creator reaching over 50,000 followers
                across Instagram and TikTok. As an AI engineer, his background bridges deep
                technical software development with practical, high-retention content creation.
                Instead of keeping his expertise behind the scenes, he turned the camera on his own
                work. Today, he helps creators, founders, and brands cut through the noise of
                emerging tech, finding the tools, modern design strategies, and automated systems
                that actually help them build, ship, and grow.
              </p>
            </div>
            <p className="mt-12 text-[12px] text-white/25">(c) 2026 Hassan Mazari. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
