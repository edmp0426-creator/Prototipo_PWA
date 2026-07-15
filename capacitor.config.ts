import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ejemplo.geopwa',
  appName: 'Geo PWA',
  webDir: 'out',
  server: { androidScheme: 'https' }
};

export default config;
