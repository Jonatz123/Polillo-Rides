import React, { useState } from 'react';
import { Logo } from './Logo';
import { UserIcon, XIcon } from './icons';

interface LandingProps {
  onLogin: () => void;
}

const AuthForm: React.FC<{
  view: 'login' | 'signup';
  setView: (view: 'landing' | 'login' | 'signup') => void;
  onLogin: () => void;
}> = ({ view, setView, onLogin }) => {
  const isLogin = view === 'login';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd handle form validation and API calls here
    onLogin();
  };

  return (
    <div className="relative z-10 w-full max-w-sm animate-slide-up">
      <div className="relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl p-8">
        <button
          onClick={() => setView('landing')}
          className="absolute top-3 right-3 p-2 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Back to home"
        >
          <XIcon className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-white mb-6">
          {isLogin ? 'Welcome Back!' : 'Create Your Account'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
              <input type="text" name="name" id="name" required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
            <input type="email" name="email" id="email" required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <input type="password" name="password" id="password" required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          {!isLogin && (
            <div>
              <label htmlFor="confirm-password"className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
              <input type="password" name="confirm-password" id="confirm-password" required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          )}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-blue-900 text-white font-bold text-base px-8 py-3 rounded-xl shadow-lg hover:bg-blue-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-slate-400"
            >
              {isLogin ? 'Mag-Log-in' : 'Gumawa ng Account'}
            </button>
          </div>
        </form>
        
        <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-4">
            {isLogin ? "Wala ka pang account?" : "May account ka na?"}
            <button
                onClick={() => setView(isLogin ? 'signup' : 'login')}
                className="font-semibold text-blue-800 dark:text-blue-400 hover:underline ml-1"
            >
                {isLogin ? 'Gumawa' : 'Mag-log-in'}
            </button>
        </p>
      </div>
    </div>
  );
};


const Landing: React.FC<LandingProps> = ({ onLogin }) => {
  const [view, setView] = useState<'landing' | 'login' | 'signup'>('landing');

  return (
    <div className="min-h-screen bg-[#89B6E0] dark:bg-slate-900 flex flex-col justify-center items-center p-8 text-center overflow-hidden">
      {/* Background shapes for decoration */}
      <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 w-96 h-96 bg-blue-300/30 dark:bg-blue-900/40 rounded-full filter blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-96 h-96 bg-blue-300/40 dark:bg-blue-900/50 rounded-full filter blur-3xl opacity-50"></div>

       {view === 'landing' ? (
        <div className="relative z-10 flex flex-col items-center justify-center space-y-8 w-full">
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <Logo className="w-40 h-40 md:w-48 md:h-48" />
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                Welcome to Polillo Rides App!
              </h1>
            </div>
            <div className="relative z-10 w-full max-w-xs animate-fade-in" style={{ animationDelay: '0.6s' }}>
              <div className="flex flex-col items-center justify-center space-y-4">
                  <button
                      onClick={onLogin}
                      className="w-full bg-blue-900 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:bg-blue-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-slate-400"
                  >
                      Get Started
                  </button>
                  <div className="flex items-center justify-center gap-4 text-center">
                      <button
                          onClick={() => setView('login')}
                          className="font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline text-sm"
                      >
                          Mag-Log-in
                      </button>
                      <span className="text-slate-600 dark:text-slate-400">|</span>
                      <button
                          onClick={() => setView('signup')}
                          className="font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline text-sm"
                      >
                          Gumawa ng Account
                      </button>
                  </div>
              </div>
            </div>
        </div>
      ) : (
        <AuthForm view={view} setView={setView} onLogin={onLogin} />
      )}
    </div>
  );
};

export default Landing;