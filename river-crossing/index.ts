import { registerRootComponent } from 'expo';
import { withGraphics } from './src/withGraphics';

// The app is imported after the graphics engine is ready, because the scene
// compiles its water shader as soon as it loads.
withGraphics(() => registerRootComponent(require('./App').default));
