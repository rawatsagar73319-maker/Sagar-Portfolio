import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';

export const SERVICE_OPTIONS = [
  'AI & Prompting',
  'Web & Apps',
  'SEO & Content',
  'Excel & MIS',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

interface ServiceSelectorProps {
  services: ServiceOption[];
  setServices: React.Dispatch<React.SetStateAction<ServiceOption[]>>;
  onContinue: () => void;
  onOpenAssistant: (services: ServiceOption[]) => void;
}

export function ServiceSelector({
  services,
  setServices,
  onContinue,
  onOpenAssistant,
}: ServiceSelectorProps) {
  const toggleService = (option: ServiceOption) => {
    setServices((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full max-w-xl"
    >
      <h2 className="text-2xl font-medium tracking-tight text-[#1C2E1E] mb-2">
        What are we building today?
      </h2>
      <p className="opacity-85 text-[#738273] mb-8">
        Select focus areas to inquire or launch Sagar&apos;s AI Studio
      </p>

      {/* Multi-Select Pills with staggered entrance and tactile hover */}
      <div className="flex flex-wrap gap-3 mb-6">
        {SERVICE_OPTIONS.map((option, idx) => {
          const isSelected = services.includes(option);
          return (
            <motion.button
              key={option}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.25 + idx * 0.05 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => toggleService(option)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C2E1E] focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-[#1C2E1E] text-white shadow-md shadow-emerald-950/10'
                  : 'bg-white text-[#1C2E1E] border border-[#EAECE9] hover:border-[#4D6D47]/50 hover:bg-[#FAFBF9]'
              }`}
            >
              {isSelected && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="inline-flex items-center justify-center"
                >
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                </motion.span>
              )}
              <span>{option}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Contingent Feedback Status Banner */}
      <AnimatePresence mode="wait">
        {services.length === 0 ? (
          <motion.div
            key="empty-services"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="py-2"
          >
            <p className="opacity-50 italic text-xs text-neutral-600">
              Please click to select services above.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="active-services"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="overflow-hidden"
          >
            <div className="bg-[#FAFBF9] border border-[#EAECE9] rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#1C2E1E]">
                Selected:{' '}
                <span className="font-medium">{services.join(', ')}</span>
              </p>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAssistant(services)}
                  className="inline-flex items-center gap-1.5 text-[#1C2E1E] uppercase text-xs font-semibold tracking-wider hover:opacity-70 transition-opacity cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap"
                >
                  <span>Open AI Studio</span>
                </button>
                <button
                  type="button"
                  onClick={onContinue}
                  className="group inline-flex items-center gap-1.5 text-[#4D6D47] uppercase text-xs font-semibold tracking-wider hover:opacity-75 transition-opacity cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap"
                >
                  <span>Let&apos;s Go</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
