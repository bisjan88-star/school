import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.school.feemanager',
  appName: 'School Fee Manager',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#15803D',
      showSpinner: true,
      spinnerColor: '#FFFFFF',
    },
  },
};

export default config;
