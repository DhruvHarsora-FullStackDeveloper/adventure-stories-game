import { SplashScreen } from 'expo-router';
import React, { useEffect } from 'react';
import { StoryMapScreen } from '@modules';

/**
 * The App Component
 * Opens the start screen. Children play offline and without an account, so the sign in flow
 * (`ROUTES.SignIn`) and the home tabs (`ROUTES.Home`) are not part of the way in.
 * @returns {React.ReactElement} The start screen.
 */
export default function App(): React.ReactElement {
  /**
   * Hide the splash screen once the component mounts.
   * Ensures the splash screen remains visible until the app is ready to render,
   * preventing any flicker or blank screens during the initial load.
   */
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return <StoryMapScreen />;
}
