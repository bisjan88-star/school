import { setupSupabase } from '@/lib/supabase';
import { setupIndexedDB } from '@/lib/indexeddb';
import { CloudBackupManager } from '@/lib/cloud-backup';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/store/useStore';
import { useEffect, useState } from 'react';

// Initialize all services on app start
useEffect(() => {
  setupIndexedDB();
  setupSupabase();
  const cloudBackup = new CloudBackupManager();
  cloudBackup.init();
}, []);

function App() {
  const { user, isLoading } = useAuth();
  const { isCloudConfigured } = useStore();
  const [isReady, setIsReady] = useState(false);

  // Wait for auth and data to load
  useEffect(() => {
    const checkReady = () => {
      if (!isLoading && user !== null) {
        setIsReady(true);
      }
    };
    checkReady();
  }, [isLoading, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-300">
          <svg className="w-12 h-12 animate-spin mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12l4 8c.492-.436 1.132-.7 1.808-.893 9.4 2.202 9.4 9.667 0 0-7.48-7.467-7.48-7.467Z"/>
          </svg>
          <span>Loading School Fee Manager...</span>
        </div>
      </div>
    );
  }

  if (!isReady || !user) {
    return (
      <div className="min-h-screen bg-primary text-white p-4">
        <h1 className="text-2xl font-bold">School Fee Manager</h1>
        <p className="mt-2 text-gray-200">Initializing...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light">
      {/* Fixed Top Header with Safe Area */}
      <header className="fixed top-0 left-0 right-0 bg-primary/90 backdrop-blur-sm border-b border-white/10 z-50 safe-area-inset-top">
        <div className="max-w-[calc(100%-60px)] mx-auto flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-emerald-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            <h1 className="text-xl font-bold tracking-tight">School Fee Manager</h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-200">
            {user?.email ? (
              <span>Logged in as {user.email}</span>
            ) : (
              <button onClick={() => window.alert('Sign in clicked')} className="underline text-gray-200">Sign in</button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pt-20 pb-80 px-4">

        {/* Bottom Navigation - Fixed */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40 safe-area-inset-bottom">
          <div className="flex">
            {/* Dashboard Tab */}
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={currentTab === 'dashboard' ? 'block py-2 px-4 rounded-t-lg bg-primary text-white font-medium' : 'block py-2 px-4 rounded-t-lg text-gray-500 font-medium hover:text-primary hover:bg-gray-50'}
            >
              <svg className="w-5 h-5 inline-block mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 00-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 00-1 1m-6 0h6"/>
              </svg>
              Dashboard
            </button>

            {/* Fees Tab */}
            <button
              onClick={() => setCurrentTab('fees')}
              className={currentTab === 'fees' ? 'block py-2 px-4 rounded-t-lg bg-primary text-white font-medium' : 'block py-2 px-4 rounded-t-lg text-gray-500 font-medium hover:text-primary hover:bg-gray-50'}
            >
              <svg className="w-5 h-5 inline-block mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              Fees
            </button>

            {/* Reports Tab */}
            <button
              onClick={() => setCurrentTab('reports')}
              className={currentTab === 'reports' ? 'block py-2 px-4 rounded-t-lg bg-primary text-white font-medium' : 'block py-2 px-4 rounded-t-lg text-gray-500 font-medium hover:text-primary hover:bg-gray-50'}
            >
              <svg className="w-5 h-5 inline-block mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Reports
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => setCurrentTab('settings')}
              className={currentTab === 'settings' ? 'block py-2 px-4 rounded-t-lg bg-primary text-white font-medium' : 'block py-2 px-4 rounded-t-lg text-gray-500 font-medium hover:text-primary hover:bg-gray-50'}
            >
              <svg className="w-5 h-5 inline-block mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              </svg>
              Settings
            </button>
          </div>
        </nav>

        {/* Tab Content */}
        <div className="pt-24 pb-16">
          {currentTab === 'dashboard' && <Dashboard />}
          {currentTab === 'fees' && <FeesTab />}
          {currentTab === 'reports' && <ReportsTab />}
          {currentTab === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  );
}

export default App;
