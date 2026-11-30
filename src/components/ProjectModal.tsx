import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (projectTitle: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onRequestSimilar,
}: ProjectModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  const gallery = project
    ? [project.col2Image, project.col1Images[0], project.col1Images[1]]
    : [];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0F0C]/90 backdrop-blur-md p-4 sm:p-6 md:p-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-[32px] sm:rounded-[40px] border border-[#88A882]/35 bg-[#131A14] p-5 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#E8EFE9]/15">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs sm:text-sm uppercase tracking-widest text-[#88A882]">
                  <span className="tabular-nums">{project.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#E8EFE9]">
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project preview"
                className="w-11 h-11 rounded-full border border-[#E8EFE9]/25 flex items-center justify-center text-[#E8EFE9] hover:bg-[#1C2E1E] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Image Preview */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 flex flex-col gap-4">
                <div className="w-full aspect-[16/10] overflow-hidden rounded-[24px] sm:rounded-[32px] bg-[#0B0F0C] border border-[#E8EFE9]/10">
                  <ResilientImage
                    src={gallery[activeImageIdx]}
                    alt={`${project.title} frame ${activeImageIdx + 1}`}
                    className="w-full h-full object-cover"
                    fallbackLabel={project.title}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {gallery.map((src, idx) => (
                    <button
                      key={`${project.number}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-[16/10] overflow-hidden rounded-2xl border-2 transition-all cursor-pointer ${
                        activeImageIdx === idx
                          ? 'border-[#88A882]'
                          : 'border-transparent opacity-55 hover:opacity-90'
                      }`}
                    >
                      <ResilientImage
                        src={src}
                        alt={`${project.title} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                        fallbackLabel={`Frame ${idx + 1}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Project Brief */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-6 h-full">
                <div className="flex flex-col gap-5">
                  <p className="text-[#E8EFE9]/85 text-sm sm:text-base font-light leading-relaxed">
                    {project.summary}
                  </p>

                  <div className="flex flex-col gap-2 pt-4 border-t border-[#E8EFE9]/15">
                    <span className="text-xs uppercase tracking-widest text-[#88A882]">
                      Deliverables
                    </span>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#E8EFE9]">
                      {project.deliverables.map((item, idx) => (
                        <span key={item} className="inline-flex items-center gap-2">
                          <span>{item}</span>
                          {idx < project.deliverables.length - 1 && (
                            <span aria-hidden="true" className="text-[#E8EFE9]/35">
                              /
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const title = project.title;
                    onClose();
                    onRequestSimilar(title);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C2E1E] border border-[#4D6D47] px-6 py-3.5 text-sm font-medium uppercase tracking-widest text-white hover:bg-[#27402A] transition-colors cursor-pointer"
                >
                  <span>Start Similar Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
