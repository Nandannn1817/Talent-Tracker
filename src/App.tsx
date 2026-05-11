/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { SplashScreen } from "./screens/SplashScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { AuthScreen } from "./screens/AuthScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { StudentDashboardScreen } from "./screens/StudentDashboardScreen";
import { ScoutDashboardScreen } from "./screens/ScoutDashboardScreen";
import { supabase } from "./lib/supabase";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'onboarding' | 'auth' | 'dashboard' | 'studentDashboard' | 'scoutDashboard'>('splash');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        const role = session.user.user_metadata?.role;
        if (role === 'athlete') setCurrentScreen('studentDashboard');
        else if (role === 'scout') setCurrentScreen('scoutDashboard');
        else setCurrentScreen('dashboard');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        const role = session.user.user_metadata?.role;
        if (role === 'athlete') setCurrentScreen('studentDashboard');
        else if (role === 'scout') setCurrentScreen('scoutDashboard');
        else setCurrentScreen('dashboard');
      } else {
        setCurrentScreen('auth');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="bg-background text-text-primary h-[100dvh] flex flex-col overflow-hidden relative font-body selection:bg-primary-container selection:text-background">
      <AnimatePresence mode="wait">
        {currentScreen === 'splash' && (
          <SplashScreen key="splash" onComplete={() => setCurrentScreen('onboarding')} />
        )}
        {currentScreen === 'onboarding' && (
          <OnboardingScreen key="onboarding" onComplete={() => setCurrentScreen('auth')} />
        )}
        {currentScreen === 'auth' && (
          <AuthScreen key="auth" onLogin={() => {}} />
        )}
        {currentScreen === 'dashboard' && (
          <DashboardScreen key="dashboard" />
        )}
        {currentScreen === 'studentDashboard' && (
          <StudentDashboardScreen key="studentDashboard" />
        )}
        {currentScreen === 'scoutDashboard' && (
          <ScoutDashboardScreen key="scoutDashboard" />
        )}
      </AnimatePresence>
    </div>
  );
}
