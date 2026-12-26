import React from 'react';
import { Image, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoryIcons } from '../../assets';
import { ImageButton } from '../../components';
import { Strings } from '../../constants';
import { useTheme } from '../../hooks';
import { scale } from '../../theme';
import styleSheet from './BadgesStyles';
import useBadges from './useBadges';

/**
 * The BadgesScreen component: all badges, story by story. Earned ones shine, the others wait on a
 * dashed plate. A tap plays the part that ends with the badge.
 * @returns {React.ReactElement} A React element.
 */
const BadgesScreen: React.FC = () => {
  const { styles } = useTheme(styleSheet);
  const insets = useSafeAreaInsets();
  const { groups, earnedText, pendingText, share, playPhase, goBack } = useBadges();
  const top = Math.max(insets.top, scale(14));
  const side = Math.max(insets.left, insets.right, scale(18));

  return (
    <View style={[styles.screen, { paddingHorizontal: side, paddingTop: top }]} testID="badges">
      <StatusBar hidden />
      <View style={styles.header}>
        <ImageButton
          accessibilityLabel={Strings.Badges.btnBack}
          image={StoryIcons.buttonHome}
          testID="badges-back"
          onPress={goBack}
        />
        <Text accessibilityRole="header" style={styles.title}>
          {Strings.Badges.title}
        </Text>
        <View style={styles.totals}>
          <View style={styles.row}>
            <Text style={styles.earned} testID="badges-earned">
              {earnedText}
            </Text>
            <Text style={styles.pending} testID="badges-pending">
              {pendingText}
            </Text>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${Math.round(share * 100)}%` }]} />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + scale(16) }]}
        showsVerticalScrollIndicator={false}
      >
        {groups.map(({ id: storyId, title, score, badges }) => (
          <View key={storyId} style={styles.group} testID={`badges-${storyId}`}>
            <View style={styles.groupHeader}>
              <Text accessibilityRole="header" style={styles.groupTitle}>
                {title}
              </Text>
              <Image source={StoryIcons.star} resizeMode="contain" style={styles.star} />
              <Text style={styles.score}>{score}</Text>
            </View>
            <View style={styles.badges}>
              {badges.map(({ id, picture, label, earned, open }) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ disabled: !open }}
                  disabled={!open}
                  testID={`badges-${storyId}-${id}`}
                  onPress={() => playPhase(storyId, id)}
                  style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
                >
                  <View
                    style={[
                      styles.plate,
                      !earned && styles.plateWaiting,
                      !earned && open && styles.plateNext
                    ]}
                  >
                    <Image
                      source={picture}
                      resizeMode="contain"
                      style={[styles.picture, !earned && styles.pictureWaiting]}
                    />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default BadgesScreen;
BadgesScreen.displayName = 'BadgesScreen';
