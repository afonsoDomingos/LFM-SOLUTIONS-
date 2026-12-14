import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mz.lfmsolutions.app',
  appName: 'LFM Solutions',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
