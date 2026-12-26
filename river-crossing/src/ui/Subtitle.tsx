import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { Line } from '../story/types';
import { colors, fonts } from './theme';

const speakerColor = { narrator: '#8a6237', mia: '#e3a62f', oliver: '#3f7f86', tilly: '#6f9a4c' };

export function Subtitle({ line, top, sideSpace }: { line: Line; top: number; sideSpace: number }) {
  return (
    <Animated.View
      key={line.text}
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(120)}
      pointerEvents="none"
      style={[styles.row, { top, left: sideSpace, right: sideSpace }]}
    >
      <View style={[styles.bubble, { borderColor: speakerColor[line.speaker] }]}>
        <Text style={styles.text} maxFontSizeMultiplier={1.3}>{line.text}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', alignItems: 'center' },
  bubble: { backgroundColor: colors.cream, borderWidth: 3, borderRadius: 22, paddingHorizontal: 20, paddingVertical: 5 },
  text: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: colors.ink, textAlign: 'center' },
});
