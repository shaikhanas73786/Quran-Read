import type { CapacitorConfig } from '@capacitor/cli';
import { APP_NAME, ANDROID_APP_ID } from './src/config/constants';

const config: CapacitorConfig = {
  appId: ANDROID_APP_ID,
  appName: APP_NAME,
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    Haptics: {},
  },
};

export default config;
