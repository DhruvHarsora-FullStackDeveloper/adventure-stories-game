import { defineProGuardRules, getEnvironmentConfig } from './buildconfig';

/* eslint-disable require-jsdoc */
const defineConfig = ({ config }) => {
  // Expo CLI replaces unknown NODE_ENV values such as "preview", so our own setting goes first.
  const APP_ENV = process.env.EXPO_PUBLIC_ENVIRONMENT ?? process.env.NODE_ENV;

  const { appName, bundleIdentifier } = getEnvironmentConfig(APP_ENV);

  return {
    ...config,
    name: appName,
    owner: 'dhruv-harsora',
    slug: 'talehop',
    version: '1.0.0',
    orientation: 'landscape',
    icon: './src/assets/appIcon/icon.png',
    scheme: 'talehop',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    splash: {
      image: './src/assets/appIcon/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#2D5948'
    },
    ios: {
      bundleIdentifier: bundleIdentifier,
      infoPlist: {
        NSCameraUsageDescription: 'This app requires to access your photo library'
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './src/assets/appIcon/androidForeground.png',
        backgroundImage: './src/assets/appIcon/androidBackground.png'
      },
      package: bundleIdentifier,
      permissions: ['CAMERA'],
      intentFilters: [
        {
          action: 'VIEW',
          data: [
            {
              scheme: 'talehop'
            }
          ],
          category: ['BROWSABLE', 'DEFAULT']
        }
      ]
    },
    web: {
      bundler: 'metro',
      output: 'static'
    },
    plugins: [
      'expo-localization',
      'expo-asset',
      ['expo-font', { fonts: ['./src/assets/fonts/Andika-Bold.ttf'] }],
      [
        'expo-audio',
        {
          microphonePermission: false,
          recordAudioAndroid: false,
          enableBackgroundPlayback: false
        }
      ],
      'expo-router',
      [
        'expo-build-properties',
        {
          android: {
            enableProguardInReleaseBuilds: true,
            extraProguardRules: defineProGuardRules(bundleIdentifier)
          },
          ios: {
            deploymentTarget: '16.4'
          }
        }
      ],
      [
        'react-native-permissions',
        {
          iosPermissions: ['Camera']
        }
      ],
      ['./withCustomSigning']
    ],
    experiments: {
      typedRoutes: true
    },
    // Only what AppEnvConst reads. Never spread process.env here: it would copy every secret of the
    // build computer into the app.
    extra: {
      EXPO_PUBLIC_ENVIRONMENT: process.env.EXPO_PUBLIC_ENVIRONMENT,
      EXPO_PUBLIC_SENTRY_URL: process.env.EXPO_PUBLIC_SENTRY_URL,
      EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
      eas: { projectId: 'c2e2ba4a-282e-4fcd-a737-803afbe66bfe' }
    }
  };
};

export default defineConfig;
