import type { ActorId } from '../../../story';

/** How a cut-out character is put together. Numbers are in the character's own drawing. */
export interface Rig {
  name: ActorId;
  scale: number;
  foot: [number, number];
  /** Joints the cut-out parts turn around, in the character's own drawing. */
  joints: Record<'legBack' | 'legFront' | 'armBack' | 'armFront' | 'head', [number, number]>;
  ears?: { earBack: [number, number]; earFront: [number, number] };
  mouth: [number, number];
  /** How far the front arm lifts while talking. Negative turns it the other way. */
  gesture: number;
  stepRate: number;
  blinkOffset: number;
}

export const MIA: Rig = {
  name: 'mia',
  scale: 0.54,
  foot: [200, 616],
  joints: {
    legBack: [172, 458],
    legFront: [218, 458],
    armBack: [150, 320],
    armFront: [252, 320],
    head: [202, 306]
  },
  mouth: [211, 244],
  gesture: 1,
  stepRate: 9,
  blinkOffset: 0
};

export const OLIVER: Rig = {
  name: 'oliver',
  scale: 0.5,
  foot: [150, 400],
  joints: {
    legBack: [122, 345],
    legFront: [170, 345],
    armBack: [102, 252],
    armFront: [200, 252],
    head: [154, 244]
  },
  ears: { earBack: [126, 128], earFront: [178, 128] },
  mouth: [174, 213],
  gesture: 1,
  stepRate: 12,
  blinkOffset: 1.7
};

export const PIP: Rig = {
  name: 'pip',
  scale: 0.48,
  foot: [150, 283],
  joints: {
    legBack: [128, 254],
    legFront: [178, 254],
    armBack: [106, 200],
    armFront: [160, 206],
    head: [142, 172]
  },
  mouth: [98, 147],
  // Pip looks to the left, so the arm lifts the other way.
  gesture: -0.45,
  stepRate: 12,
  blinkOffset: 3.1
};
