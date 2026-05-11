import { Zap, Mail, Lock, ArrowRight, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import React, { useState } from "react";
import { supabase } from "../lib/supabase";

export function AuthScreen({ onLogin }: { onLogin: () => void, key?: string }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [role, setRole] = useState<'coach' | 'athlete' | 'scout'>('coach');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Check if Supabase keys are missing
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      setError("Supabase configuration is missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables via Application Settings -> Secrets.");
      return;
    }

    if (import.meta.env.VITE_SUPABASE_URL.startsWith('eyJ')) {
      setError("Looks like you pasted your Anon Key into the VITE_SUPABASE_URL field. The URL should look like 'https://abcdefghijklmno.supabase.co'. You can find it in Supabase under Project Settings -> API -> Project URL.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Request timed out. Please check your Supabase URL.")), 10000)
    );

    try {
      if (isLogin) {
        const { error: signInError } = await Promise.race([
          supabase.auth.signInWithPassword({
            email,
            password,
          }),
          timeoutPromise
        ]) as any;
        if (signInError) throw signInError;
        onLogin();
      } else {
        const { error: signUpError } = await Promise.race([
          supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                role: role
              }
            }
          }),
          timeoutPromise
        ]) as any;
        if (signUpError) throw signUpError;
        
        setSuccess("Registration successful! Please log in.");
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      if (err.message === "Email not confirmed") {
        setError("Email not confirmed. Check your inbox for a confirmation link, or disable 'Confirm email' under Authentication -> Providers -> Email in your Supabase Dashboard.");
      } else {
        setError(err.message || "An error occurred during authentication.");
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="absolute inset-0 flex flex-col bg-background"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat grayscale opacity-30 mix-blend-luminosity"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAfcfoCBwWMBEijrFxgfA2rpu3WNeTP3bdluBOdHORXwvee0xYNU7omDc90WmXNN6oJMdydYScSNNJwEv2x49yl0fMiMSkkOKC_SNqONQasY2ySbjrnMrpwNQlIP1YgwolmNZGthx4bBGXPUto-7eUOGWPJaS1tHeqZqtCbRTEr3Whl6j8jk-sfzROrfnB8JnYdEIGcQ3A3as4-f1U7dgKR2WTZxeUa9VnCurPLVmvbGGpuoV9EuBhMOb6LrwDN2BJLvyjzpQAbzTM')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      </div>

      <main className="relative z-10 flex flex-col h-full px-8 py-12 max-w-lg mx-auto w-full justify-center">
        <div className="flex flex-col gap-2 mb-8">
          <Zap className="h-8 w-8 text-primary-container fill-primary-container mb-4" />
          <h2 className="font-display text-4xl font-bold uppercase italic text-text-primary leading-none tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-body-lg text-text-muted mt-2 border-l-2 border-primary-container pl-4">
            {isLogin ? 'Log in to your account.' : 'Join the talent discovery network.'}
          </p>
        </div>

        <div className="min-h-[60px] flex flex-col justify-end pb-4">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl flex items-center gap-3 text-sm"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}
            {success && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-primary-container/10 border border-primary-container/20 text-primary-container p-3 rounded-xl flex items-center gap-3 text-sm"
              >
                <Zap className="w-5 h-5 flex-shrink-0" />
                <p>{success}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <form className="flex flex-col gap-5" onSubmit={handleAuth}>
           {/* Role Selection for Sign Up */}
           {!isLogin && (
             <div className="flex bg-surface-alt/60 backdrop-blur-md rounded-2xl p-1 mb-2 border border-surface-alt">
               <button
                 type="button"
                 onClick={() => setRole('coach')}
                 className={`flex-1 py-3 text-xs sm:text-sm rounded-xl font-bold tracking-wider uppercase transition-all ${
                   role === 'coach' ? 'bg-primary-container text-on-primary-fixed shadow-md' : 'text-text-muted hover:text-white'
                 }`}
               >
                 Coach
               </button>
               <button
                 type="button"
                 onClick={() => setRole('athlete')}
                 className={`flex-1 py-3 text-xs sm:text-sm rounded-xl font-bold tracking-wider uppercase transition-all ${
                   role === 'athlete' ? 'bg-primary-container text-on-primary-fixed shadow-md' : 'text-text-muted hover:text-white'
                 }`}
               >
                 Athlete
               </button>
               <button
                 type="button"
                 onClick={() => setRole('scout')}
                 className={`flex-1 py-3 text-xs sm:text-sm rounded-xl font-bold tracking-wider uppercase transition-all ${
                   role === 'scout' ? 'bg-primary-container text-on-primary-fixed shadow-md' : 'text-text-muted hover:text-white'
                 }`}
               >
                 Scout
               </button>
             </div>
           )}

           {/* Email */}
           <div className="flex flex-col gap-2">
             <label className="text-[10px] font-bold text-text-muted tracking-[0.2em] uppercase">Email</label>
             <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-container transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-alt/60 backdrop-blur-md border border-surface-alt focus:border-primary-container/50 rounded-2xl h-16 pl-12 pr-4 text-text-primary outline-none transition-all placeholder:text-text-muted/40" 
                  placeholder="teacher@school.edu" 
                  required 
                />
             </div>
           </div>

           {/* Password */}
           <div className="flex flex-col gap-2">
             <label className="text-[10px] font-bold text-text-muted tracking-[0.2em] uppercase">Password</label>
             <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-container transition-colors" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-alt/60 backdrop-blur-md border border-surface-alt focus:border-primary-container/50 rounded-2xl h-16 pl-12 pr-12 text-text-primary outline-none transition-all placeholder:text-text-muted/40" 
                  placeholder="••••••••" 
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
             </div>
           </div>

           {/* Confirm Password */}
           {!isLogin && (
             <div className="flex flex-col gap-2">
               <label className="text-[10px] font-bold text-text-muted tracking-[0.2em] uppercase">Confirm Password</label>
               <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-container transition-colors" />
                  <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-surface-alt/60 backdrop-blur-md border border-surface-alt focus:border-primary-container/50 rounded-2xl h-16 pl-12 pr-12 text-text-primary outline-none transition-all placeholder:text-text-muted/40" 
                    placeholder="••••••••" 
                    required 
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors focus:outline-none"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
               </div>
             </div>
           )}

           {/* Submit */}
           <button 
             type="submit" 
             disabled={loading}
             className="w-full h-16 rounded-full bg-primary-container text-on-primary-fixed font-display font-bold tracking-[0.2em] uppercase mt-6 hover:bg-white active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 transition-all flex items-center justify-center gap-3 group shadow-[0_8px_32px_rgba(212,240,0,0.3)]"
           >
             {loading ? (
               <Loader2 className="w-6 h-6 animate-spin text-on-primary-fixed" />
             ) : (
               <>
                 <span className="relative z-10">{isLogin ? 'LOG IN' : 'SIGN UP'}</span>
                 <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
               </>
             )}
           </button>
        </form>

        <div className="mt-12 text-center">
          <button 
            type="button"
            onClick={toggleAuthMode} 
            className="text-text-muted/60 text-[10px] font-bold uppercase tracking-[0.2em] hover:text-text-primary transition-colors py-2"
          >
            {isLogin ? 'NEED AN ACCOUNT? SIGN UP' : 'HAVE AN ACCOUNT? LOG IN'}
          </button>
        </div>
      </main>
    </motion.div>
  );
}
