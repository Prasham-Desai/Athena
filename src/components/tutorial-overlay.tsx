'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, BookOpen, Calendar, Clock, Hourglass, BarChart, Settings, ChevronRight, ChevronLeft } from '@/components/ui/icons';
import { OwlArt } from '@/components/brand/art';
import { Modal } from '@/components/ui/modal';

const TUTORIAL_PAGES = [
  {
    title: 'Welcome to Athena',
    description: 'Your premium study management dashboard. Let\'s take a quick tour of what you can do here to boost your productivity.',
    icon: null,
    tone: 'tone-rose',
  },
  {
    title: 'Dashboard Overview',
    description: 'Get a bird\'s-eye view of your overall completion, revision progress, daily streak, and tasks due today. Everything you need at a glance.',
    icon: Target,
    tone: 'tone-rose',
  },
  {
    title: 'Subject Tracking',
    description: 'Organize your learning by subjects, chapters, and topics. Track your completion percentage and never lose track of what to study next.',
    icon: BookOpen,
    tone: 'tone-sage',
  },
  {
    title: 'Daily Planner & Tasks',
    description: 'Plan your day effectively. Add tasks, set priorities, and assign due dates to ensure you hit all your study goals on time.',
    icon: Calendar,
    tone: 'tone-berry',
  },
  {
    title: 'Revision Tracker',
    description: 'Spaced repetition made easy. Track topics that need revision to ensure long-term retention of your study material.',
    icon: Clock,
    tone: 'tone-gold',
  },
  {
    title: 'Deadlines',
    description: 'Set a date and time, choose the subjects, chapters and topics to finish by then, and tick them off. The nearest deadline is always on your dashboard.',
    icon: Hourglass,
    tone: 'tone-berry',
  },
  {
    title: 'Detailed Analytics',
    description: 'Visualize your progress. View beautiful charts showing your study minutes over time and analyze your weekly productivity.',
    icon: BarChart,
    tone: 'tone-iris',
  },
  {
    title: 'Customize Your Experience',
    description: 'Tweak Athena to fit your style. Head over to settings to adjust themes, font sizes, and manage your data.',
    icon: Settings,
    tone: 'tone-neutral',
  },
];

export function TutorialOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalPages = TUTORIAL_PAGES.length;

  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem('athena-tutorial-seen');
    if (!hasSeenTutorial) {
      // Small delay to let the app load before showing tutorial
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || isPaused) return;

    const timer = setInterval(() => {
      setCurrentPage((prev) => {
        if (prev === totalPages - 1) {
          // If at the end, just stop auto-navigating
          setIsPaused(true);
          return prev;
        }
        return prev + 1;
      });
    }, 5000); // 5 seconds per slide

    return () => clearInterval(timer);
  }, [isOpen, isPaused, totalPages]);

  const handleSkip = () => {
    setIsOpen(false);
    localStorage.setItem('athena-tutorial-seen', 'true');
  };

  const handleFinish = () => {
    setIsOpen(false);
    localStorage.setItem('athena-tutorial-seen', 'true');
  };

  const goToNext = () => {
    setIsPaused(true);
    if (currentPage < totalPages - 1) setCurrentPage(currentPage + 1);
  };

  const goToPrev = () => {
    setIsPaused(true);
    if (currentPage > 0) setCurrentPage(currentPage - 1);
  };

  if (!isOpen) return null;

  const currentSlide = TUTORIAL_PAGES[currentPage];
  const Icon = currentSlide.icon;
  const isLast = currentPage === totalPages - 1;

  return (
    <Modal
      open={isOpen}
      onClose={handleSkip}
      size="md"
      eyebrow={<span className="num">A short tour · {currentPage + 1} of {totalPages}</span>}
      title={currentSlide.title}
      footer={
        <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-center gap-1">
            <button type="button" onClick={goToPrev} disabled={currentPage === 0} className="btn btn-ghost btn-icon btn-sm" aria-label="Previous step">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={goToNext} disabled={isLast} className="btn btn-ghost btn-icon btn-sm" aria-label="Next step">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
            <button type="button" onClick={handleSkip} className="btn btn-ghost">
              Skip Tutorial
            </button>
            {isLast ? (
              <button type="button" onClick={handleFinish} className="btn btn-primary">
                Get Started
              </button>
            ) : (
              <button type="button" onClick={goToNext} className="btn btn-ink">
                Next
              </button>
            )}
          </div>
        </div>
      }
    >
      <div onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
        {/* Step progress: one segment per step, the current one fills */}
        <div className="flex gap-1.5" aria-hidden="true">
          {TUTORIAL_PAGES.map((_, idx) => (
            <div key={idx} className="relative h-1 flex-1 overflow-hidden rounded-full bg-line">
              {idx < currentPage && <div className="bg-brand absolute inset-0" />}
              {idx === currentPage && (
                <motion.div
                  key={`${currentPage}-${isPaused}`}
                  className="bg-brand absolute inset-y-0 left-0 rounded-full"
                  initial={{ width: isPaused ? '100%' : '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: isPaused ? 0 : 5, ease: 'linear' }}
                />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[12rem] flex-col items-center gap-5 pt-7 text-center sm:flex-row sm:items-start sm:text-left"
          >
            {Icon ? (
              <span aria-hidden="true" className={`orb orb-lg ${currentSlide.tone}`}>
                <Icon weight="duotone" />
              </span>
            ) : (
              <OwlArt className="w-24 shrink-0" />
            )}
            <p className="pt-1 text-base leading-relaxed text-ink-soft">{currentSlide.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}
