/** Phones have Skia built in, so the app can start straight away. */
export const withGraphics = (start: () => void) => start();
