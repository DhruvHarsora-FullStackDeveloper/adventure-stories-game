import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { tokenArt, uiArt } from '../scene/art';
import type { Progress } from '../story/engine';
import type { Scene } from '../story/types';
import { ImageButton } from './ImageButton';
import { colors, fonts } from './theme';

type Settings = Pick<Progress, 'muted' | 'subtitles'>;

/** Shown before starting and while paused. */
export function MenuPanel({ title, playLabel, settings, onPlay, onChange, onRestart }: {
  title: string;
  playLabel: string;
  settings: Settings;
  onPlay: () => void;
  onChange: (change: Partial<Settings>) => void;
  onRestart?: () => void;
}) {
  const { muted, subtitles } = settings;
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(250)} style={styles.cover}>
      <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.2}>{title}</Text>
      <ImageButton label={playLabel} image={uiArt.play} size={124} onPress={onPlay} />
      <View style={styles.row}>
        <ImageButton
          label={muted ? 'Turn sound on' : 'Turn sound off'}
          image={muted ? uiArt.soundOff : uiArt.soundOn}
          onPress={() => onChange({ muted: !muted })}
        />
        <ImageButton
          label={subtitles ? 'Hide subtitles' : 'Show subtitles'}
          image={subtitles ? uiArt.textOn : uiArt.textOff}
          onPress={() => onChange({ subtitles: !subtitles })}
        />
        {onRestart && <ImageButton label="Start again from the beginning" image={uiArt.again} onPress={onRestart} />}
      </View>
    </Animated.View>
  );
}

const picture: Record<string, number> = { turtle: uiArt.tilly, pattern: tokenArt.moon };

/** One star for each way across. A missing one is an invitation, not a failure. */
export function EndPanel({ discoveries, found, onAgain }: {
  discoveries: Scene['discoveries'];
  found: string[];
  onAgain: () => void;
}) {
  return (
    <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} style={styles.end} pointerEvents="box-none">
      <View style={styles.card}>
        <View style={styles.row}>
          {discoveries.map(({ id, label }, i) => {
            const have = found.includes(id);
            return (
              <View key={id} accessible accessibilityLabel={have ? `Found: ${label}` : 'Not found yet'} style={styles.discovery}>
                <View style={[styles.medal, !have && styles.medalEmpty]}>
                  {have ? (
                    <Image source={picture[id]} resizeMode="contain" style={styles.picture} />
                  ) : (
                    <Text style={styles.question}>?</Text>
                  )}
                </View>
                {have && (
                  <Animated.Image entering={ZoomIn.delay(350 + i * 250).springify()} source={uiArt.star} style={styles.star} />
                )}
              </View>
            );
          })}
        </View>
        <ImageButton label="Play again" image={uiArt.again} size={92} onPress={onAgain} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colors.shade, alignItems: 'center', justifyContent: 'center', gap: 16 },
  title: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 60, color: colors.cream },
  row: { flexDirection: 'row', gap: 22 },
  end: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingRight: '26%' },
  card: { backgroundColor: colors.cream, borderColor: colors.creamDeep, borderWidth: 5, borderRadius: 40, paddingHorizontal: 34, paddingVertical: 24, alignItems: 'center', gap: 20 },
  discovery: { width: 116, height: 116 },
  medal: { flex: 1, borderRadius: 58, backgroundColor: '#dcebdc', alignItems: 'center', justifyContent: 'center' },
  medalEmpty: { backgroundColor: 'transparent', borderWidth: 4, borderStyle: 'dashed', borderColor: '#c3b48f' },
  picture: { width: 88, height: 88 },
  question: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 68, color: '#b5a57d' },
  star: { position: 'absolute', right: -8, bottom: -8, width: 52, height: 52 },
});
