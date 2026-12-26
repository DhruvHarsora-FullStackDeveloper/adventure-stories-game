import React from 'react';
import { Pressable, ScrollView, StatusBar, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoryIcons } from '../../assets';
import { ImageButton } from '../../components';
import { Strings } from '../../constants';
import { useTheme } from '../../hooks';
import { Colors, scale } from '../../theme';
import styleSheet from './ParentsStyles';
import useParents from './useParents';

/**
 * The ParentsScreen component: settings and information for grown-ups, behind a small question.
 * @returns {React.ReactElement} A React element.
 */
const ParentsScreen: React.FC = () => {
  const { styles, theme } = useTheme(styleSheet);
  const insets = useSafeAreaInsets();
  const parents = useParents();
  const corner = {
    top: Math.max(insets.top, scale(14)),
    left: Math.max(insets.left, scale(18))
  };
  const track = { false: Colors[theme]?.storySand, true: Colors[theme]?.speakerOliver };

  return (
    <View style={styles.screen} testID="parents">
      <StatusBar hidden />
      {!parents.unlocked && (
        <View style={styles.gate}>
          <Text accessibilityRole="header" style={styles.heading}>
            {Strings.Parents.gateTitle}
          </Text>
          <Text style={styles.heading}>{parents.question}</Text>
          <View style={styles.row}>
            {parents.answers.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={String(value)}
                testID={`parents-answer-${value}`}
                onPress={() => parents.answer(value)}
                style={styles.button}
              >
                <Text style={styles.buttonText}>{value}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {parents.unlocked && (
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.heading}>
            {Strings.Parents.title}
          </Text>
          <View style={styles.line}>
            <Text style={styles.text}>{Strings.Parents.sound}</Text>
            <Switch
              accessibilityLabel={Strings.Parents.sound}
              testID="parents-sound"
              style={styles.switch}
              trackColor={track}
              value={parents.sound}
              onValueChange={parents.toggleSound}
            />
          </View>
          <View style={styles.line}>
            <Text style={styles.text}>{Strings.Parents.subtitles}</Text>
            <Switch
              accessibilityLabel={Strings.Parents.subtitles}
              testID="parents-subtitles"
              style={styles.switch}
              trackColor={track}
              value={parents.subtitles}
              onValueChange={parents.toggleSubtitles}
            />
          </View>
          <View style={styles.line}>
            <Text style={styles.text}>
              {parents.reset === 'ask' && Strings.Parents.resetConfirm}
              {parents.reset === 'done' && Strings.Parents.resetDone}
              {parents.reset === 'idle' && Strings.Parents.reset}
            </Text>
            <View style={styles.row}>
              {parents.reset === 'ask' && (
                <Pressable
                  accessibilityRole="button"
                  testID="parents-reset-cancel"
                  onPress={parents.cancelReset}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>{Strings.Parents.btnCancel}</Text>
                </Pressable>
              )}
              {parents.reset !== 'done' && (
                <Pressable
                  accessibilityRole="button"
                  testID="parents-reset"
                  onPress={parents.reset === 'ask' ? parents.confirmReset : parents.askReset}
                  style={[styles.button, parents.reset === 'ask' && styles.buttonDanger]}
                >
                  <Text
                    style={[styles.buttonText, parents.reset === 'ask' && styles.buttonTextDanger]}
                  >
                    {Strings.Parents.btnReset}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
          <Text accessibilityRole="header" style={styles.heading}>
            {Strings.Parents.privacyTitle}
          </Text>
          <Text style={styles.text}>{Strings.Parents.privacy}</Text>
        </ScrollView>
      )}

      <ImageButton
        accessibilityLabel={Strings.Parents.btnBack}
        image={StoryIcons.buttonHome}
        testID="parents-back"
        onPress={parents.goBack}
        customStyle={[styles.floating, corner]}
      />
    </View>
  );
};

export default ParentsScreen;
ParentsScreen.displayName = 'ParentsScreen';
