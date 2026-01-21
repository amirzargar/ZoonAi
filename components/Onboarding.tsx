
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { api } from '../services/api';
import { supabase } from '../services/supabase';
import { BRIDAL_PLAN_DEFAULT } from '../constants';

interface OnboardingProps {
  onComplete: (user: UserProfile) => void;
}

type OnboardingView = 'signup' | 'login' | 'forgot';

const USER_TYPES = [
  { id: 'Bride' as const, label: 'Bride', icon: 'fa-crown', description: 'Planning a dream wedding' },
  { id: 'Professional' as const, label: 'Freelancer', icon: 'fa-palette', description: 'Independent MUA/Stylist' },
  { id: 'Vendor' as const, label: 'Salon', icon: 'fa-shop', description: 'Beauty business owner' }
];

const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [view, setView] = useState<OnboardingView>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 3>(1); 
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [type, setType] = useState<'Bride' | 'Professional' | 'Vendor'>('Bride');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLocalMode, setIsLocalMode] = useState(false);
  
  const [notification, setNotification] = useState<{title: string, body: string} | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const getRegistry = (): UserProfile[] => {
    const registry = localStorage.getItem('zoonai_registry');
    return registry ? JSON.parse(registry) : [];
  };

  const saveToRegistry = (user: UserProfile) => {
    const registry = getRegistry();
    const updatedRegistry = [...registry.filter(u => u.id !== user.id), user];
    localStorage.setItem('zoonai_registry', JSON.stringify(updatedRegistry));
  };

  const handleProceedLocally = () => {
    const emailGenerated = email || `${name.toLowerCase().replace(/\s/g, '')}@zoonai.com`;
    const localUser: UserProfile = {
      id: `local_${Date.now()}`,
      name,
      email: emailGenerated,
      password,
      type,
      activity: { savedSalons: [], searchHistory: [], recentChoices: {} }
    };
    saveToRegistry(localUser);
    onComplete(localUser);
  };

  const handleResetRecovery = () => {
    setView('login');
    setRecoveryStep(1);
    setError('');
    setSuccessMsg('');
    setOtp('');
    setGeneratedOtp('');
    setNotification(null);
  };

  const startRecovery = () => {
    setError('');
    const registry = getRegistry();
    const user = registry.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    
    if (!user) {
      setError("No account found locally with this email. Checking cloud...");
      api.getProfileByEmail(email.trim()).then(cloudProfile => {
        if (cloudProfile) {
          setError("");
          triggerRecovery(cloudProfile.email);
        } else {
          setError("No account found in ZoonAi Cloud or locally. Please Sign Up.");
        }
      });
      return;
    }
    triggerRecovery(user.email);
  };

  const triggerRecovery = (targetEmail: string) => {
    setIsLoading(true);
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setTimeout(() => {
      setRecoveryStep(2);
      setIsLoading(false);
      setSuccessMsg("System: Secure recovery code dispatched.");
      setNotification({
        title: "Security: Recovery Code",
        body: `Your ZoonAi code is ${code}. Verify to reset your access.`
      });
    }, 1500);
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      setRecoveryStep(3);
      setError('');
      setSuccessMsg('');
      setNotification(null);
    } else {
      setError("Incorrect code. Please check your notification again.");
    }
  };

  const finalizeRecovery = () => {
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const registry = getRegistry();
    const userIndex = registry.findIndex(u => u.email.toLowerCase() === email.trim().toLowerCase());
    
    if (userIndex > -1) {
      registry[userIndex].password = password;
      localStorage.setItem('zoonai_registry', JSON.stringify(registry));
      setSuccessMsg("Success! Access restored. Please login.");
      setView('login');
      setRecoveryStep(1);
      setPassword('');
      setConfirmPassword('');
    } else {
      // Restore from cloud
      api.getProfileByEmail(email.trim()).then(cloudProfile => {
        if (cloudProfile) {
          const newUser = { ...cloudProfile, password };
          saveToRegistry(newUser);
          setSuccessMsg("Cloud Profile restored locally! Please login.");
          setView('login');
        } else {
          setError("Critical Error: Cloud profile vanished during reset.");
        }
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);
    const registry = getRegistry();

    try {
      if (view === 'login') {
        const localUser = registry.find(u => 
          (u.email.toLowerCase() === email.trim().toLowerCase() || u.name.toLowerCase() === email.trim().toLowerCase())
        );

        if (localUser) {
          if (localUser.password === password) {
            onComplete(localUser);
          } else {
            setError("The password you entered is incorrect.");
            setIsLoading(false);
          }
        } else {
          // Cloud Fallback Login
          const cloudProfile = await api.getProfileByEmail(email.trim());
          if (cloudProfile) {
             // For this demo, if it exists in cloud but not locally, we restore it
             // but require the user to set a local password or use a default
             setSuccessMsg("Profile found in ZoonAi Cloud! Restoring...");
             const restoredUser = { ...cloudProfile, password: password || 'zoonai123' };
             saveToRegistry(restoredUser);
             onComplete(restoredUser);
          } else {
            setError("Account not found. Assalamu Alaikum, please join us first!");
            setIsLoading(false);
          }
        }
      } else if (view === 'signup') {
        if (password.length < 8) {
          setError("For your safety, password must be 8+ characters.");
          setIsLoading(false);
          return;
        }

        const newUser: UserProfile = {
          id: generateUUID(),
          name,
          email: email.toLowerCase(),
          password,
          type,
          activity: { savedSalons: [], searchHistory: [], recentChoices: {} }
        };

        try {
          await api.upsertProfile(newUser);
        } catch (syncErr: any) {
          console.warn("Cloud Sync Failed:", syncErr.message);
          setError("Network unstable. Proceeding in 'Local Mode'. We will sync when back online.");
          setIsLocalMode(true);
          setIsLoading(false);
          saveToRegistry(newUser);
          onComplete(newUser);
          return;
        }

        saveToRegistry(newUser);
        onComplete(newUser);
      }
    } catch (err: any) {
      setError(err.message || "A connection error occurred. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center overflow-y-auto">
      
      {notification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-[110] animate-slide-up">
          <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-white/10 flex items-start gap-4 ring-4 ring-maroon/20">
            <div className="w-10 h-10 bg-maroon rounded-xl flex items-center justify-center text-white flex-shrink-0 animate-pulse">
              <i className="fa-solid fa-envelope-open-text"></i>
            </div>
            <div className="flex-1">
              <h5 className="text-[11px] font-black uppercase tracking-[0.2em] text-maroon mb-1">ZoonAi Notification</h5>
              <p className="text-[12px] font-bold text-white mb-0.5">{notification.title}</p>
              <p className="text-[11px] text-gray-300 leading-tight">{notification.body}</p>
            </div>
          </div>
        </div>
      )}

      <div className="p-8 w-full max-w-md flex flex-col items-center">
        <div className="w-20 h-20 bg-maroon rounded-full flex items-center justify-center text-white text-4xl font-bold mb-6 shadow-xl animate-bounce">Z</div>
        
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-maroon mb-2">
            {view === 'login' ? 'Khush Amdeed' : view === 'forgot' ? 'ZoonAi Recovery' : 'Welcome'}
          </h1>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">Srinagar's Premium AI Beauty Platform</p>
        </div>

        {view !== 'forgot' && (
          <div className="w-full max-w-sm mb-8 flex bg-gray-100 p-1 rounded-2xl border border-gray-200">
            <button onClick={() => setView('signup')} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black tracking-widest ${view === 'signup' ? 'bg-white text-maroon shadow-sm border border-gray-100' : 'text-gray-400 uppercase'}`}>SIGN UP</button>
            <button onClick={() => setView('login')} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black tracking-widest ${view === 'login' ? 'bg-white text-maroon shadow-sm border border-gray-100' : 'text-gray-400 uppercase'}`}>LOGIN</button>
          </div>
        )}
        
        <div className="w-full max-w-sm space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 text-[11px] p-4 rounded-2xl border border-red-100 space-y-3 animate-shake">
              <p className="font-medium leading-relaxed flex items-center gap-2">
                <i className="fa-solid fa-circle-exclamation"></i> {error}
              </p>
              {isLocalMode && (
                <button 
                  type="button" 
                  onClick={handleProceedLocally}
                  className="w-full bg-red-600 text-white py-2 rounded-lg font-bold uppercase tracking-widest text-[10px]"
                >
                  Proceed in Local Mode
                </button>
              )}
            </div>
          )}

          {successMsg && (
            <div className="bg-green-50 text-green-600 text-[11px] p-4 rounded-2xl border border-green-100 animate-fade-in flex items-center gap-2">
               <i className="fa-solid fa-circle-check"></i>
               <p className="font-bold">{successMsg}</p>
            </div>
          )}

          {view === 'forgot' ? (
            <div className="space-y-6 animate-fade-in">
              {recoveryStep === 1 && (
                <div className="space-y-4">
                  <p className="text-xs text-gray-500 px-1 text-center">Cloud Verification: Enter your email to recover your ZoonAi identity.</p>
                  <input 
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-maroon/5 focus:border-maroon focus:outline-none transition-all"
                  />
                  <button 
                    onClick={startRecovery}
                    disabled={isLoading || !email}
                    className="w-full bg-maroon text-white py-4.5 rounded-2xl font-bold text-sm shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isLoading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : 'Request Security Code'}
                  </button>
                </div>
              )}

              {recoveryStep === 2 && (
                <div className="space-y-4">
                  <div className="text-center space-y-2">
                    <p className="text-xs text-gray-500 px-1">We've dispatched a code to:</p>
                    <p className="text-sm font-black text-maroon">{email}</p>
                  </div>
                  <input 
                    type="text" maxLength={4} required value={otp} onChange={(e) => setOtp(e.target.value)}
                    placeholder="0 0 0 0"
                    className="w-full bg-gray-50 border-2 border-maroon/10 rounded-2xl py-5 px-4 text-center text-2xl font-black tracking-[0.5em] focus:border-maroon focus:bg-white focus:outline-none transition-all"
                  />
                  <button 
                    onClick={verifyOtp}
                    className="w-full bg-maroon text-white py-4.5 rounded-2xl font-bold text-sm shadow-xl"
                  >
                    Verify & Continue
                  </button>
                  <button onClick={startRecovery} className="w-full text-[10px] font-black text-maroon/60 uppercase tracking-widest text-center mt-2">Resend Code</button>
                </div>
              )}

              {recoveryStep === 3 && (
                <div className="space-y-4">
                  <p className="text-xs text-gray-500 px-1 font-medium">Verify Success. Set a new local password for this device.</p>
                  <input 
                    type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="New Password (8+ chars)"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:border-maroon focus:outline-none"
                  />
                  <input 
                    type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:border-maroon focus:outline-none"
                  />
                  <button 
                    onClick={finalizeRecovery}
                    className="w-full bg-tilla text-white py-4.5 rounded-2xl font-bold text-sm shadow-xl shadow-tilla/20"
                  >
                    Reset Password
                  </button>
                </div>
              )}

              <button 
                onClick={handleResetRecovery}
                className="w-full text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] hover:text-maroon transition-colors pt-4"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                {view === 'signup' && (
                  <input 
                    type="text" required value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:border-maroon focus:outline-none"
                  />
                )}
                <input 
                  type="text" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:border-maroon focus:outline-none"
                />
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 focus:border-maroon focus:outline-none"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-maroon"
                  >
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                
                {view === 'login' && (
                  <div className="text-right px-1">
                    <button 
                      type="button" 
                      onClick={() => {
                        setView('forgot');
                        setRecoveryStep(1);
                        setError('');
                        setSuccessMsg('');
                        setOtp('');
                      }}
                      className="text-[11px] font-bold text-maroon/60 hover:text-maroon transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
              </div>

              {view === 'signup' && (
                <div className="grid grid-cols-1 gap-2">
                  {USER_TYPES.map(t => (
                    <button
                      key={t.id} type="button" onClick={() => setType(t.id)}
                      className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${type === t.id ? 'border-maroon bg-maroon/5' : 'border-gray-100'}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${type === t.id ? 'bg-maroon text-white' : 'bg-gray-100 text-gray-400'}`}>
                        <i className={`fa-solid ${t.icon}`}></i>
                      </div>
                      <div className="flex-1 text-left">
                        <h4 className="text-sm font-bold">{t.label}</h4>
                        <p className="text-[10px] text-gray-400 font-medium">{t.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <button 
                type="submit" disabled={isLoading}
                className="w-full bg-tilla text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-tilla/20 flex items-center justify-center gap-3 active:scale-95 transition-transform"
              >
                {isLoading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : (view === 'login' ? 'Secure Sign In' : 'Create ZoonAi Profile')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
