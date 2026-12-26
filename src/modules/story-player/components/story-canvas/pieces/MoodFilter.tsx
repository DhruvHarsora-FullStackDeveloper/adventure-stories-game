import { ColorMatrix, Group } from '@shopify/react-native-skia';
import React, { type PropsWithChildren } from 'react';
import type { Mood } from '../../../story';

/** Red, green and blue of the new color, each mixed from the old ones, and a little to add. */
type Mix = [red: number[], green: number[], blue: number[]];

const PLAIN: Mix = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0]
];
const MIXES: Record<Mood, Mix> = {
  night: [
    [0.26, 0.12, 0.04, 0.016],
    [0.1, 0.36, 0.1, 0.039],
    [0.15, 0.28, 0.4, 0.1]
  ],
  autumn: [
    [0.42, 0.84, -0.22, 0],
    [0.26, 0.56, 0.1, 0],
    [0.04, 0.1, 0.7, 0]
  ],
  dusk: [
    [0.9, 0.1, 0.02, 0.02],
    [0.1, 0.76, 0.04, 0.01],
    [0.08, 0.12, 0.76, 0.03]
  ],
  dark: [
    [0.24, 0.1, 0.04, 0.012],
    [0.08, 0.26, 0.08, 0.02],
    [0.12, 0.2, 0.36, 0.07]
  ]
};

/** Friends stay easy to see, so they only take on part of the mood. */
const FRIENDS: Record<Mood, number> = { night: 0.42, autumn: 0.12, dusk: 0.25, dark: 0.42 };

const matrixOf = (mood: Mood, strength: number): number[] => [
  ...MIXES[mood].flatMap((row, i) => {
    const [r, g, b, add] = row.map((v, k) => PLAIN[i][k] + (v - PLAIN[i][k]) * strength);
    return [r, g, b, 0, add];
  }),
  ...[0, 0, 0, 1, 0]
];

interface MoodFilterProps {
  mood?: Mood;
  /** The characters, or a prop that talks, are inside. */
  friends?: boolean;
}

/**
 * Colors everything inside for another time of day or year.
 * @param {PropsWithChildren<MoodFilterProps>} props - The props for the MoodFilter piece.
 * @returns {React.ReactElement} A React element.
 */
const MoodFilter: React.FC<PropsWithChildren<MoodFilterProps>> = ({ mood, friends, children }) => (
  <Group>
    {mood && <ColorMatrix matrix={matrixOf(mood, friends ? FRIENDS[mood] : 1)} />}
    {children}
  </Group>
);

export default MoodFilter;
MoodFilter.displayName = 'MoodFilter';
