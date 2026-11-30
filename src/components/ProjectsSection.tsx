import { useRef, useState, type MouseEvent } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { FadeIn } from './FadeIn';
import { LiveProjectButton } from './LiveProjectButton';
import { ResilientImage } from './ResilientImage';
import { ParticleField } from './ParticleField';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

interface StickyProjectCardProps {
  project: ProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  onSelectProject: (project: ProjectItem) => void;
}

function StickyProjectCard({
  project,
  index,
  totalCards,
  progress,
  onSelectProject,
}: StickyProjectCardProps) {
  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const rangeStart = index / totalCards;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const isLast = index === totalCards - 1;

  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      className={`lg:sticky flex items-start justify-center ${
        isLast ? 'lg:min-h-[68vh] pb-4 lg:pb-16' : 'lg:min-h-[78vh] lg:pb-12'
      }`}
      style={{ top: `calc(5.75rem + ${index * 22}px)` }}
    >
      <motion.article
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          scale,
          transformOrigin: 'top center',
          willChange: 'transform',
        }}
        className="group/card relative w-full rounded-[32px] sm:rounded-[44px] md:rounded-[52px] border border-[#88A882]/35 hover:border-[#88A882]/80 bg-[#131A14] p-4 sm:p-6 md:p-8 shadow-2xl shadow-black/40 transition-colors duration-300 overflow-hidden"
      >
        {/* Cursor-Tracking Radial Spotlight Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(520px circle at ${spotlight.x}px ${spotlight.y}px, rgba(136, 168, 130, 0.12), transparent 60%)`,
          }}
        />

        {/* Top Row */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-5 sm:mb-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <span
              className="font-display font-black text-[#E8EFE9] group-hover/card:text-[#88A882] transition-colors duration-300 leading-none tabular-nums shrink-0"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 4.75rem)' }}
            >
              {project.number}
            </span>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#88A882]">
                <span>{project.category}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span className="tabular-nums opacity-75">{project.year}</span>
              </div>
              <h3
                className="font-medium uppercase text-[#E8EFE9] leading-tight"
                style={{ fontSize: 'clamp(1.1rem, 2.2vw, 2rem)' }}
              >
                {project.title}
              </h3>
              <p className="hidden sm:block text-xs text-[#E8EFE9]/55 tracking-wide mt-0.5">
                {project.deliverables.join(' · ')}
              </p>
            </div>
          </div>

          <LiveProjectButton label="View Project" onClick={() => onSelectProject(project)} />
        </div>

        {/* Bottom Row: 2-Column Image Grid (40% Left / 60% Right) */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-10 gap-3 sm:gap-4 md:gap-5 items-stretch">
          <div className="md:col-span-4 flex flex-col gap-3 sm:gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Inspect ${project.title} detail 1`}
              className="relative w-full h-[160px] sm:h-[180px] lg:h-[175px] overflow-hidden rounded-[24px] sm:rounded-[32px] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88A882]"
            >
              <ResilientImage
                src={project.col1Images[0]}
                alt={`${project.title} showcase 1`}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                fallbackLabel={project.title}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end px-4 pb-3 text-[11px] uppercase tracking-widest text-[#E8EFE9]"
              >
                Inspect Detail
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Inspect ${project.title} detail 2`}
              className="relative w-full h-[180px] sm:h-[210px] lg:h-[225px] overflow-hidden rounded-[24px] sm:rounded-[32px] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88A882]"
            >
              <ResilientImage
                src={project.col1Images[1]}
                alt={`${project.title} showcase 2`}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                fallbackLabel={project.title}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end px-4 pb-3 text-[11px] uppercase tracking-widest text-[#E8EFE9]"
              >
                Inspect Detail
              </span>
            </button>
          </div>

          <div className="md:col-span-6">
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Inspect ${project.title} featured view`}
              className="relative w-full h-[220px] sm:h-[260px] md:h-full lg:h-[420px] overflow-hidden rounded-[24px] sm:rounded-[32px] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88A882]"
            >
              <ResilientImage
                src={project.col2Image}
                alt={`${project.title} primary showcase`}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                fallbackLabel={project.title}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end px-5 pb-4 text-xs uppercase tracking-widest text-[#E8EFE9]"
              >
                Open Case Study
              </span>
            </button>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const stackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div className="w-full bg-[#FAFBF9]">
      <section
        id="projects"
        className="scroll-mt-16 relative z-10 w-full bg-[#0B0F0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-28 pb-20 sm:pb-24 overflow-hidden"
      >
        <ParticleField variant="dark" density={32} className="opacity-65" />

        <FadeIn delay={0} y={40} className="relative z-10">
          <div className="text-center mb-14 sm:mb-20">
            <p className="text-xs uppercase tracking-widest text-[#88A882] mb-3">
              Built &amp; Shipped
            </p>
            <h2
              className="font-display hero-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 12vw, 145px)' }}
            >
              Projects
            </h2>
          </div>
        </FadeIn>

        <div
          ref={stackRef}
          className="relative z-10 max-w-6xl mx-auto flex flex-col gap-8 lg:gap-0"
        >
          {PROJECTS.map((project, index) => (
            <StickyProjectCard
              key={project.number}
              project={project}
              index={index}
              totalCards={PROJECTS.length}
              progress={scrollYProgress}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
