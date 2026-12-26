import React from 'react';
import { Image } from '@shopify/react-native-skia';
import type { Art } from '../../../stage';
import type { Board, BoardState } from '../../../story';

interface BoardPictureProps {
  board: Board;
  state: BoardState;
  art: Art;
  /** Show the places that are still empty. */
  showGaps: boolean;
}

/**
 * The tokens lying in their places: stepping stones, or shapes in a door.
 * @param {BoardPictureProps} props - The props for the BoardPicture piece.
 * @returns {React.ReactElement} A React element.
 */
const BoardPicture: React.FC<BoardPictureProps> = ({ board, state, art, showGaps }) => {
  const next = state.filled.indexOf(false);
  return (
    <>
      {board.slots.map((slot, i) => {
        const filled = state.filled[i];
        const name = `token${slot.token[0].toUpperCase()}${slot.token.slice(1)}`;
        const empty = showGaps ? (slot.empty ?? board.emptyArt) : undefined;
        const image = filled ? art[name] : empty && art[empty];
        if (!image) return null;
        const size = !filled && i === next ? slot.size * 1.1 : slot.size;
        return (
          <Image
            key={i}
            image={image}
            x={slot.x - size / 2}
            y={slot.y - size / 2}
            width={size}
            height={size}
            fit="contain"
          />
        );
      })}
    </>
  );
};

export default BoardPicture;
BoardPicture.displayName = 'BoardPicture';
