import { Fill, Group, Shader, Skia, rect } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

// Water that flows towards the viewer: ripples are squeezed near the horizon
// and stretched up close.
const water = Skia.RuntimeEffect.Make(`
uniform float t;
float hash(float2 p) { p = fract(p * float2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(float2 p) {
  float2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), f.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
}
half4 main(float2 p) {
  float near = clamp((p.y - 425.0) / 675.0, 0.0, 1.0);
  float depth = 5.0 / (near + 0.16);
  float2 q = float2((p.x - 990.0) / (60.0 + 190.0 * near), depth + t * 0.42);
  float slow = noise(q * float2(1.6, 1.3) + float2(t * 0.1, 0.0));
  float ripple = noise(q * float2(3.2, 6.0) + slow * 2.0);
  half3 color = mix(half3(0.93, 0.87, 0.66), half3(0.27, 0.58, 0.58), half(smoothstep(0.0, 0.26, near)));
  color = mix(color, half3(0.09, 0.36, 0.41), half(smoothstep(0.2, 1.0, near) * 0.85));
  color += half3(0.10, 0.12, 0.10) * half(smoothstep(0.45, 0.9, slow));
  color += half3(0.30, 0.30, 0.22) * half(smoothstep(0.70, 0.86, ripple));
  color -= half3(0.05, 0.06, 0.05) * half(smoothstep(0.45, 0.15, ripple));
  return half4(color, 1.0);
}`)!;

interface RiverProps {
  clock: SharedValue<number>;
}

/**
 * The moving water.
 * @param {RiverProps} props - The props for the River piece.
 * @returns {React.ReactElement} A React element.
 */
const River: React.FC<RiverProps> = ({ clock }) => {
  const uniforms = useDerivedValue(() => ({ t: clock.value % 600 }));
  return (
    <Group clip={rect(620, 424, 780, 676)}>
      <Fill>
        <Shader source={water} uniforms={uniforms} />
      </Fill>
    </Group>
  );
};

export default River;
River.displayName = 'River';
