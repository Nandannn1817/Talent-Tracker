import { Zap, Target, Activity, Users, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";

export function OnboardingScreen({ onComplete }: { onComplete: () => void, key?: string }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Talent Identification",
      desc: "Finding raw potential with elite athletic telemetry and performance analysis protocols.",
      icon: Target,
    },
    {
      title: "Advanced Analytics",
      desc: "Measure every metric. Speed, vertical, strength, and real-time biomechanics.",
      icon: Activity,
    },
    {
      title: "Community Growth",
      desc: "Building local legends. Rank against top athletes and show your true potential.",
      icon: Users,
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 flex flex-col"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat grayscale opacity-60 mix-blend-luminosity"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAfcfoCBwWMBEijrFxgfA2rpu3WNeTP3bdluBOdHORXwvee0xYNU7omDc90WmXNN6oJMdydYScSNNJwEv2x49yl0fMiMSkkOKC_SNqONQasY2ySbjrnMrpwNQlIP1YgwolmNZGthx4bBGXPUto-7eUOGWPJaS1tHeqZqtCbRTEr3Whl6j8jk-sfzROrfnB8JnYdEIGcQ3A3as4-f1U7dgKR2WTZxeUa9VnCurPLVmvbGGpuoV9EuBhMOb6LrwDN2BJLvyjzpQAbzTM')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/80 to-background" />
      </div>

      <main className="relative z-10 flex flex-col h-full px-8 pt-16 pb-12 max-w-lg mx-auto w-full">
        {/* Top Header */}
        <div className="flex items-center gap-2 mb-8">
           <Zap className="h-6 w-6 text-primary-container fill-primary-container" />
           <span className="font-display font-bold text-lg tracking-widest text-text-primary uppercase mt-1">TALENT TRACKER</span>
        </div>

        {/* Swipeable Content */}
        <div className="flex-1 flex flex-col justify-center relative w-full h-full overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute inset-x-0 inset-y-8 flex flex-col justify-center"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={1}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.x < -50) {
                    handleNext();
                  } else if (offset.x > 50) {
                    handlePrev();
                  }
                }}
              >
                {(() => {
                  const Icon = steps[step].icon;
                  return (
                    <div className="flex flex-col gap-6 cursor-grab active:cursor-grabbing pb-12">
                      <div className="w-20 h-20 rounded-2xl bg-primary-container/10 border border-primary-container/30 flex items-center justify-center mb-4">
                        <Icon className="w-10 h-10 text-primary-container" />
                      </div>
                      <h2 className="font-display text-5xl font-bold uppercase italic text-text-primary leading-none tracking-tight">
                        {steps[step].title}
                      </h2>
                      <p className="text-body-lg text-text-muted mt-2 border-l-2 border-primary-container pl-4">
                        {steps[step].desc}
                      </p>
                    </div>
                  );
                })()}
              </motion.div>
            </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="flex flex-col gap-8 w-full mt-auto">
          {/* Pagination Indicators */}
          <div className="flex gap-3">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-primary-container shadow-[0_0_8px_rgba(212,240,0,0.6)]' : 'w-2 bg-surface-alt'}`}
              />
            ))}
          </div>

          <div className="flex flex-col gap-4 mt-6 w-full min-h-[5rem] justify-center">
            <AnimatePresence mode="wait">
              {step === steps.length - 1 ? (
                <motion.button 
                  key="enter-btn"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  onClick={onComplete}
                  className="w-full h-16 rounded-full overflow-hidden bg-primary-container text-on-primary-fixed group active:scale-[0.98] transition-all duration-300 shadow-[0_8px_32px_rgba(212,240,0,0.3)] flex justify-center items-center gap-3 font-display font-bold tracking-[0.2em] uppercase"
                >
                  <span className="relative z-10">ENTER ARENA</span>
                  <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              ) : (
                <motion.div
                  key="swipe-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-2 text-text-muted/40 uppercase tracking-[0.2em] text-[10px] font-bold h-16"
                >
                   <span>Swipe to continue</span>
                   <ArrowRight className="w-3 h-3" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </motion.div>
  );
}
