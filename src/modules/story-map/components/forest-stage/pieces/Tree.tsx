import React from 'react';
import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../../assets';
import { useTheme } from '../../../../../hooks';
import styleSheet from '../ForestStageStyles';
import { useFall, useTree } from '../useForestMotion';
import type { Box } from '../ForestStageTypes';

const { appleTree, tokenLeaf } = MagicalForestAssets.pictures;
/** Where leaves come off, as parts of the tree's width and height. */
const LEAVES = [
  { x: 0.22, y: 0.4 },
  { x: 0.38, y: 0.3 },
  { x: 0.52, y: 0.45 },
  { x: 0.64, y: 0.32 },
  { x: 0.76, y: 0.42 }
];

interface LeafProps {
  tree: Box;
  order: number;
}

/**
 * One falling leaf.
 * @param {LeafProps} props - The tree it falls from, and its number.
 * @returns {React.ReactElement} A React element.
 */
const Leaf: React.FC<LeafProps> = ({ tree, order }) => {
  const { styles } = useTheme(styleSheet);
  const style = useFall(tree.height * 0.55, order);
  const { x, y } = LEAVES[order];
  const size = tree.width * 0.075;
  const place = { left: tree.width * x, top: tree.height * y, width: size, height: size };
  return (
    <Animated.Image source={tokenLeaf} resizeMode="contain" style={[styles.piece, place, style]} />
  );
};

interface TreeProps {
  box: Box;
  order: number;
  active: boolean;
  label: string;
}

/**
 * A tree in the wind. A tap shakes it, and leaves fall.
 * @param {TreeProps} props - Its place, number, name, and whether the wind blows.
 * @returns {React.ReactElement} A React element.
 */
const Tree: React.FC<TreeProps> = ({ box, order, active, label }) => {
  const { styles } = useTheme(styleSheet);
  const { style, shakes, rattle } = useTree(order, active);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={`forest-tree-${order + 1}`}
      onPress={rattle}
      style={[styles.piece, box]}
    >
      <Animated.Image source={appleTree} resizeMode="contain" style={[styles.tree, style]} />
      {/* A new key lets the leaves fall again from the top. */}
      {shakes > 0 && LEAVES.map(({ x }, i) => <Leaf key={`${shakes}-${x}`} tree={box} order={i} />)}
    </Pressable>
  );
};

export default Tree;
Tree.displayName = 'Tree';
Leaf.displayName = 'Leaf';
