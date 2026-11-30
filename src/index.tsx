import './style.css'
import './main.css'
import { setupSupabase } from '@/lib/supabase';
import { setupIndexedDB } from '@/lib/indexeddb';
import { CloudBackupManager } from '@/lib/cloud-backup';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/store/useStore';
import { createRoot } from 'react-dom/client';
import { App as MainApp } from '@/App';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 2,
    },
  },
});

// Initialize services
setupIndexedDB();
setupSupabase();

const supabase = setupSupabase();
const cloudBackup = new CloudBackupManager();
cloudBackup.init();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <MainApp />
    </QueryClientProvider>
  </React.StrictMode>
);
