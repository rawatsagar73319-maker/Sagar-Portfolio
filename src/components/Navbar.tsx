import { Fragment, useEffect, useState } from 'react';
import { motion } from 'motion/react';

export type NavTargetId = 'about' | 'skills' | 'projects' | 'studio-3d' | 'assistant';

const NAV_ITEMS: Array<{ label: string; target: NavTargetId }> = [
  { label: 'About', target: 'about' },
  { label: 'Skills', target: 'skills' },
  { label: 'Projects', target: 'projects' },
  { label: '3D Lab', target: 'studio-3d' },
  { label: 'AI Studio', target: 'assistant' },
];

interface NavbarProps {
  onNavigate: (target: NavTargetId) => void;
  onGetInTouch: () => void;
}

export function Navbar({ onNavigate, onGetInTouch }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState<NavTargetId | null>(null);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.target)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTarget(entry.target.id as NavTargetId);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    for (const sec of sections) observer.observe(sec);
    return () => observer.disconnect();
  }, []);

  const handleMobileNav = (target: NavTargetId) => {
    setIsMobileMenuOpen(false);
    onNavigate(target);
  };

  const handleMobileContact = () => {
    setIsMobileMenuOpen(false);
    onGetInTouch();
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 inset-x-0 z-40 px-5 sm:px-8 py-4 sm:py-5 flex flex-row justify-between items-center bg-white/88 backdrop-blur-md border-b border-[#EAECE9]"
      >
        {/* Logo (Left) */}
        <a
          href="#spade-hero"
          onClick={(e) => {
            e.preventDefault();
            setActiveTarget(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex flex-row items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2E1E] rounded-sm shrink-0"
        >
          <span className="text-[21px] sm:text-[26px] tracking-tight text-[#1C2E1E] font-medium select-none whitespace-nowrap">
            Sagar&reg;
          </span>
          <span
            aria-hidden="true"
            className="text-[24px] sm:text-[28px] text-[#4D6D47] select-none tracking-[-0.02em] font-medium leading-none mb-1 inline-block transition-transform duration-300 group-hover:rotate-45"
          >
            &#10033;
          </span>
        </a>

        {/* Desktop Nav Links (Center) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex flex-row items-center text-[16px] lg:text-[19px] text-[#1C2E1E]"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeTarget === item.target;
            return (
              <Fragment key={item.target}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  className={`relative transition-colors cursor-pointer bg-transparent border-0 p-0 pb-1 text-[16px] lg:text-[19px] whitespace-nowrap ${
                    isActive
                      ? 'text-[#1C2E1E] font-medium'
                      : 'text-[#1C2E1E]/75 font-normal hover:text-[#1C2E1E]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#4D6D47] rounded-full"
                    />
                  )}
                </button>
                {idx < NAV_ITEMS.length - 1 && (
                  <span className="opacity-35 select-none pb-1">,&nbsp;</span>
                )}
              </Fragment>
            );
          })}
        </nav>

        {/* Desktop CTA (Right) */}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            onGetInTouch();
          }}
          className="hidden md:inline-block text-[16px] lg:text-[19px] text-[#1C2E1E] font-medium underline underline-offset-4 decoration-[#4D6D47] hover:opacity-65 transition-opacity whitespace-nowrap shrink-0"
        >
          Get in touch
        </a>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
          className="md:hidden relative z-40 flex flex-col justify-center items-center w-10 h-10 gap-[5px] cursor-pointer bg-transparent border-0"
        >
          <span
            className={`w-6 h-[2px] bg-[#1C2E1E] transition-all duration-300 ${
              isMobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-[#1C2E1E] transition-all duration-300 ${
              isMobileMenuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-[#1C2E1E] transition-all duration-300 ${
              isMobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''
            }`}
          />
        </button>
      </motion.header>

      {/* Full-Screen Mobile Navigation Overlay */}
      <div
        aria-hidden={!isMobileMenuOpen}
        className={`md:hidden fixed inset-0 z-30 bg-white/95 backdrop-blur-md transition-opacity duration-300 flex flex-col justify-between px-6 pt-28 pb-12 ${
          isMobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleMobileNav(item.target)}
              className="text-left text-4xl font-normal tracking-tight text-[#1C2E1E] hover:opacity-60 transition-opacity cursor-pointer bg-transparent border-0 p-0"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-[#EAECE9]">
          <button
            type="button"
            onClick={handleMobileContact}
            className="text-2xl text-[#1C2E1E] font-medium underline underline-offset-4 decoration-[#4D6D47] hover:opacity-60 transition-opacity cursor-pointer bg-transparent border-0 p-0"
          >
            Get in touch
          </button>
        </div>
      </div>
    </>
  );
}
