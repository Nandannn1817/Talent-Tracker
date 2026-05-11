import { Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";

export function SplashScreen({ onComplete }: { onComplete: () => void, key?: string }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 flex flex-col items-center justify-center bg-background z-50"
    >
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8, type: "spring" }}
        className="flex flex-col items-center"
      >
        <Zap className="h-20 w-20 text-primary-container fill-primary-container mb-8" />
        <h1 className="font-display text-5xl italic text-text-primary uppercase flex flex-col items-center leading-none font-bold">
          <span>TALENT</span>
          <span className="flex items-center">
            TR
            <span className="text-primary-container relative inline-block mx-[-2px] italic skew-x-[-10deg]">
              A
            </span>
            CKER
          </span>
        </h1>
      </motion.div>
    </motion.div>
  );
}
