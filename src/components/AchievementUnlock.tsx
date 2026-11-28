import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo } from 'react';
import { Modal, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useContent } from '../state/ContentContext';
import { useProgress } from '../state/ProgressContext';
import { useTheme } from '../theme';
import { AppText as Text } from './AppText';
import { Button } from './Button';

const MAX_SHOWN = 3;

/**
 * Announces freshly earned achievements.
 *
 * Mounted once at the root rather than per screen, because a badge can unlock from
 * anywhere — finishing a lesson, scoring a quiz, mastering a term, opening a chain.
 * Dismissing calls `clearNewlyUnlocked()`, which is what actually drains the queue;
 * without that the home screen's notification dot stays lit forever.
 */
export const AchievementUnlock: React.FC = () => {
  const { newlyUnlocked, clearNewlyUnlocked } = useProgress();
  const { achievements } = useContent();
  const { colors, radius, spacing, typography } = useTheme();

  // An id with no matching achievement (content edited since it was earned) is
  // dropped rather than rendered blank.
  const earned = useMemo(
    () => newlyUnlocked.map((id) => achievements.find((a) => a.id === id)).filter((a) => a !== undefined),
    [newlyUnlocked, achievements]
  );

  const visible = earned.length > 0;

  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      progress.value = withSpring(1, { damping: 14, stiffness: 140 });
    } else {
      progress.value = withTiming(0, { duration: 150 });
    }
  }, [visible, progress]);

  // If every queued id failed to resolve there is nothing to show, but the queue
  // still needs draining or the dot never clears.
  useEffect(() => {
    if (newlyUnlocked.length > 0 && earned.length === 0 && achievements.length > 0) {
      clearNewlyUnlocked();
    }
  }, [newlyUnlocked.length, earned.length, achievements.length, clearNewlyUnlocked]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.92 + progress.value * 0.08 }],
  }));

  if (!visible) return null;

  const shown = earned.slice(0, MAX_SHOWN);
  const overflow = earned.length - shown.length;
  const plural = earned.length > 1;

  return (
    <Modal transparent visible animationType="fade" onRequestClose={clearNewlyUnlocked}>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.xl,
        }}
      >
        <Animated.View style={[{ width: '100%', maxWidth: 360 }, cardStyle]}>
          <View style={{ borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.surface }}>
            <LinearGradient
              colors={colors.accentGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingVertical: spacing.xl, paddingHorizontal: spacing.lg, alignItems: 'center' }}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.78)' }}>
                {plural ? `${earned.length} badges unlocked` : 'Badge unlocked'}
              </Text>
              <Text
                style={{ ...typography.title, color: '#FFFFFF', marginTop: 4, textAlign: 'center' }}
                accessibilityRole="header"
              >
                Nice work
              </Text>
            </LinearGradient>

            <View style={{ padding: spacing.lg }}>
              {shown.map((achievement, i) => (
                <View
                  key={achievement.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: i === 0 ? 0 : spacing.md,
                  }}
                >
                  <View
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: radius.tile,
                      backgroundColor: colors.primaryMuted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 26 }}>{achievement.icon}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.sm }}>
                    <Text style={{ fontSize: 15.5, fontWeight: '800', color: colors.text, letterSpacing: -0.2 }}>
                      {achievement.title}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textMuted, lineHeight: 19, marginTop: 1 }}>
                      {achievement.description}
                    </Text>
                  </View>
                </View>
              ))}

              {overflow > 0 ? (
                <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: spacing.md, textAlign: 'center' }}>
                  and {overflow} more
                </Text>
              ) : null}

              <Button
                title="Keep going"
                onPress={clearNewlyUnlocked}
                fullWidth
                style={{ marginTop: spacing.lg }}
              />
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};
