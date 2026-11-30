import { useEffect, useRef, useState } from 'react';
import { MARQUEE_IMAGES } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  const row1Base = MARQUEE_IMAGES.slice(0, 11);
  const row2Base = MARQUEE_IMAGES.slice(11);

  const row1Images = [...row1Base, ...row1Base, ...row1Base];
  const row2Images = [...row2Base, ...row2Base, ...row2Base];

  useEffect(() => {
    let rafId = 0;

    const updateOffset = () => {
      const el = sectionRef.current;
      if (!el) return;
      const sectionTop = el.getBoundingClientRect().top + window.scrollY;
      const nextOffset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;
      setOffset(nextOffset);
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateOffset);
    };

    updateOffset();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div className="w-full bg-white">
      <section
        ref={sectionRef}
        aria-label="Selected Digital & Motion Experiments"
        className="relative z-10 w-full bg-[#0B0F0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] pt-16 sm:pt-24 md:pt-28 pb-12 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-6 mb-8 sm:mb-10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-widest text-[#E8EFE9]/60">
            Selected Exploration · AI Tools · Motion &amp; Web
          </p>
          <p className="text-xs uppercase tracking-widest text-[#88A882]">
            Interactive Reel
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {/* Row 1: moves RIGHT on scroll */}
          <div className="w-full overflow-hidden">
            <div
              className="flex gap-3 w-max"
              style={{
                transform: `translate3d(calc(-33.333% + ${offset - 200}px), 0, 0)`,
                willChange: 'transform',
              }}
            >
              {row1Images.map((src, idx) => (
                <div
                  key={`row1-${idx}`}
                  className="w-[300px] sm:w-[400px] h-[200px] sm:h-[260px] shrink-0 overflow-hidden rounded-2xl bg-[#131A14] border border-[#E8EFE9]/10"
                >
                  <ResilientImage
                    src={src}
                    alt={`Digital Exploration ${(idx % row1Base.length) + 1}`}
                    loading="lazy"
                    className="w-full h-full rounded-2xl object-cover"
                    fallbackLabel={`Exploration ${(idx % row1Base.length) + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 2: moves LEFT on scroll */}
          <div className="w-full overflow-hidden">
            <div
              className="flex gap-3 w-max"
              style={{
                transform: `translate3d(calc(-33.333% + ${-(offset - 200)}px), 0, 0)`,
                willChange: 'transform',
              }}
            >
              {row2Images.map((src, idx) => (
                <div
                  key={`row2-${idx}`}
                  className="w-[300px] sm:w-[400px] h-[200px] sm:h-[260px] shrink-0 overflow-hidden rounded-2xl bg-[#131A14] border border-[#E8EFE9]/10"
                >
                  <ResilientImage
                    src={src}
                    alt={`Digital Exploration ${(idx % row2Base.length) + 12}`}
                    loading="lazy"
                    className="w-full h-full rounded-2xl object-cover"
                    fallbackLabel={`Exploration ${(idx % row2Base.length) + 12}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
