import { Image } from '@shopify/react-native-skia';
import React from 'react';
import type { Art, Layout } from '../../../stage';

interface PartProps {
  art: Art;
  layout: Layout;
  /** The character or object this part belongs to. */
  group: string;
  part: string;
}

/**
 * One cut-out picture, placed where it belongs in its own drawing.
 * @param {PartProps} props - The props for the Part piece.
 * @returns {React.ReactElement} A React element.
 */
const Part: React.FC<PartProps> = ({ art, layout, group, part }) => {
  const box = layout[group]?.[part];
  const image = art[`${group}${part[0].toUpperCase()}${part.slice(1)}`];
  return box && image ? <Image image={image} {...box} fit="fill" /> : null;
};

export default Part;
Part.displayName = 'Part';
