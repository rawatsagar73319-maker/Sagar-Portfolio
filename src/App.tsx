import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BackgroundVideo } from './components/BackgroundVideo';
import { Navbar, type NavTargetId } from './components/Navbar';
import {
  ServiceSelector,
  type ServiceOption,
} from './components/ServiceSelector';
import { MarqueeSection } from './components/MarqueeSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ThreeShowcaseSection } from './components/ThreeShowcaseSection';
import { AssistantSection } from './components/AssistantSection';
import { ProjectModal } from './components/ProjectModal';
import { InquiryModal } from './components/InquiryModal';
import { ParticleField } from './components/ParticleField';
import { useTypewriter } from './hooks/useTypewriter';
import { SAGAR_PROFILE, type ProjectItem } from './data/portfolioData';

const SERVICE_TO_AI_MODE: Record<ServiceOption, string> = {
  'AI & Prompting': 'prompt_engineering',
  'Web & Apps': 'development',
  'SEO & Content': 'content',
  'Excel & MIS': 'data',
};

export default function App() {
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [inquiryTopic, setInquiryTopic] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [requestedAiMode, setRequestedAiMode] = useState<string | null>(null);

  const { displayed, done } = useTypewriter("Hi, i'm sagar.\nlet's build next.", 38, 600);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const scrollToSection = (id: NavTargetId | 'assistant') => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenAssistantWithServices = (selected: ServiceOption[]) => {
    if (selected.length > 0) {
      setRequestedAiMode(SERVICE_TO_AI_MODE[selected[0]]);
    }
    scrollToSection('assistant');
  };

  const openInquiry = (topic = '') => {
    setInquiryTopic(topic);
    setIsInquiryOpen(true);
  };

  return (
    <div
      className="relative bg-white text-neutral-900 font-sans selection:bg-[#EAECE9] selection:text-[#1C2E1E] antialiased"
      style={{ overflowX: 'clip' }}
    >
      <Navbar
        onNavigate={(target) => scrollToSection(target)}
        onGetInTouch={() => openInquiry()}
      />

      {/* Section 1: Fused Daylight Scrubbing-Video + Live Particle Hero */}
      <div className="relative flex flex-col lg:block lg:min-h-screen">
        <BackgroundVideo />
        <ParticleField
          variant="light"
          density={28}
          className="hidden lg:block z-[1] opacity-60"
        />

        <div className="relative z-10 flex flex-col order-first lg:order-none w-full bg-white lg:bg-transparent pb-8 lg:pb-0 lg:min-h-screen">
          <main
            id="spade-hero"
            className="w-full max-w-7xl mx-auto px-6 py-12 pt-24 sm:pt-28 lg:pt-24 flex-1 flex flex-col justify-center"
          >
            {/* Typewriter Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs sm:text-sm uppercase tracking-widest text-[#4D6D47] mb-4 font-medium">
                {SAGAR_PROFILE.identity}
              </p>
              <h1 className="text-5xl md:text-6xl lg:text-[76px] font-normal tracking-tight text-black leading-[1.08] mb-8 select-none w-full whitespace-pre-wrap">
                {displayed}
                {!done && (
                  <span className="inline-block w-[2px] h-[1.1em] bg-black align-middle ml-[2px] animate-blink" />
                )}
              </h1>
            </motion.div>

            {/* Secondary Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <p className="text-lg md:text-xl text-[#5A635A] leading-relaxed font-normal mb-12 max-w-2xl">
                {SAGAR_PROFILE.tagline} B.Com student &amp; NTC COPA creator from{' '}
                <br className="hidden sm:inline" />
                Ghaziabad crafting AI tools, SEO platforms, and digital products.
              </p>
            </motion.div>

            {/* Interactive Multi-Select Service Pills */}
            <ServiceSelector
              services={services}
              setServices={setServices}
              onContinue={() => openInquiry()}
              onOpenAssistant={handleOpenAssistantWithServices}
            />
          </main>
        </div>
      </div>

      {/* Section 2: Scroll-Driven Obsidian Showcase Marquee */}
      <MarqueeSection />

      {/* Section 3: Obsidian + Magnetic Silhouette About Me */}
      <AboutSection
        onContactClick={() => openInquiry()}
        onOpenAssistant={() => scrollToSection('assistant')}
      />

      {/* Section 4: Daylight Botanical Skills, Education & Credentials */}
      <ServicesSection />

      {/* Section 5: Obsidian-Forest Sticky Stacking Projects */}
      <ProjectsSection onSelectProject={(project) => setSelectedProject(project)} />

      {/* Section 6: Interactive Three.js Spatial Core Showcase */}
      <ThreeShowcaseSection />

      {/* Section 7 & Footer: Daylight Personal AI Assistant + Forest-Moss Journey */}
      <AssistantSection
        requestedModeId={requestedAiMode}
        onContactClick={() => openInquiry()}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestSimilar={(title) => openInquiry(title)}
      />

      <InquiryModal
        isOpen={isInquiryOpen}
        selectedServices={services}
        initialTopic={inquiryTopic}
        onClose={() => setIsInquiryOpen(false)}
      />
    </div>
  );
}
