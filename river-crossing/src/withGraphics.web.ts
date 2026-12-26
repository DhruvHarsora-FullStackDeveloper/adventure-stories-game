import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

/** Browsers first download Skia from public/canvaskit.wasm (copied by `npm run web`). */
export const withGraphics = (start: () => void) => {
  LoadSkiaWeb({ locateFile: (file: string) => `/${file}` }).then(start, console.error);
};
