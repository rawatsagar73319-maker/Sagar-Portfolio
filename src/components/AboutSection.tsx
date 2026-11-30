import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FadeIn } from './FadeIn';
import { Magnet } from './Magnet';
import { AnimatedText } from './AnimatedText';
import { ResilientImage } from './ResilientImage';
import { ParticleField } from './ParticleField';
import { HERO_PORTRAIT_URL, SAGAR_PROFILE } from '../data/portfolioData';

interface AboutSectionProps {
  onContactClick: () => void;
  onOpenAssistant: () => void;
}

export function AboutSection({
  onContactClick,
  onOpenAssistant,
}: AboutSectionProps) {
  const [showFullStory, setShowFullStory] = useState(false);

  return (
    <section
      id="about"
      className="scroll-mt-16 relative w-full bg-[#0B0F0C] text-[#E8EFE9] px-5 sm:px-8 md:px-10 py-20 sm:py-28 overflow-hidden"
    >
      <ParticleField variant="dark" density={34} className="opacity-70" />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Magnetic Silhouette Portrait with soft Obsidian-Pine glow */}
        <div className="lg:col-span-5 flex justify-center">
          <FadeIn delay={0.1} y={30}>
            <Magnet
              padding={150}
              strength={3}
              activeTransition="transform 0.3s ease-out"
              inactiveTransition="transform 0.6s ease-in-out"
            >
              <div className="group relative w-[270px] sm:w-[330px] md:w-[370px] rounded-[40px] overflow-hidden border border-[#88A882]/25 hover:border-[#88A882]/60 transition-colors duration-300 bg-[#131A14]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-radial from-[#4D6D47]/25 via-transparent to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-100 opacity-75"
                />
                <ResilientImage
                  src={HERO_PORTRAIT_URL}
                  alt="Sagar silhouette portrait"
                  className="relative w-full aspect-[3/4] object-cover object-top scale-[1.06] [mask-image:radial-gradient(ellipse_at_50%_45%,black_54%,transparent_95%)] transition-transform duration-500 group-hover:scale-[1.09]"
                  fallbackLabel="Sagar"
                />
              </div>
            </Magnet>
          </FadeIn>
        </div>

        {/* Right: Gradient Heading + Scroll-Driven AnimatedText */}
        <div className="lg:col-span-7 flex flex-col items-start gap-8 sm:gap-10">
          <FadeIn delay={0} y={30}>
            <div className="flex flex-col gap-2">
              <p className="text-xs uppercase tracking-widest text-[#88A882]">
                {SAGAR_PROFILE.location} · B.Com · NTC COPA
              </p>
              <h2
                className="font-display hero-heading font-black uppercase leading-none tracking-tight"
                style={{ fontSize: 'clamp(3rem, 8vw, 108px)' }}
              >
                About me
              </h2>
            </div>
          </FadeIn>

          <AnimatedText
            text={SAGAR_PROFILE.aboutShort}
            className="text-[#E8EFE9] font-normal leading-relaxed max-w-2xl"
            style={{ fontSize: 'clamp(1.05rem, 1.9vw, 1.38rem)' }}
          />

          <div className="flex flex-col items-start gap-4 w-full max-w-2xl">
            <button
              type="button"
              onClick={() => setShowFullStory((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#88A882] hover:text-[#E8EFE9] transition-colors cursor-pointer bg-transparent border-b border-[#88A882]/35 pb-1"
            >
              <span>
                {showFullStory
                  ? 'Hide Background Details'
                  : 'Read Full Experience & Education'}
              </span>
              {showFullStory ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {showFullStory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-3 text-sm sm:text-base font-light text-[#E8EFE9]/80 leading-relaxed pt-2">
                    {SAGAR_PROFILE.fullStory.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <FadeIn delay={0.15} y={20}>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onContactClick}
                className="rounded-full bg-[#1C2E1E] border border-[#4D6D47] text-white px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-widest hover:bg-[#27402A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Get in touch
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenAssistant}
                className="rounded-full border border-[#E8EFE9]/35 text-[#E8EFE9] px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-widest hover:bg-[#E8EFE9]/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                Try AI Studio
              </motion.button>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
