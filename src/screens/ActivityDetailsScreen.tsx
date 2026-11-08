import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Activity } from '../data/activities';
import { styles } from '../styles';

type Props = {
  activity: Activity;
  isSaved: boolean;
  storageBusy: boolean;
  storageError: string;
  onToggleSaved: () => void;
};

export default function ActivityDetailsScreen({
  activity, isSaved, storageBusy, storageError, onToggleSaved,
}: Props) {
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.detailCard}>
          <Text style={styles.link}>{activity.category}</Text>
          <Text accessibilityRole="header" style={styles.heading}>{activity.title}</Text>
          <Text style={styles.muted}>{activity.time}</Text>
          <Text style={styles.muted}>{activity.location}</Text>
          <Text style={styles.muted}>{activity.duration} · {activity.price}</Text>
          <Text style={styles.bodyText}>{activity.description}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: storageBusy }}
          disabled={storageBusy}
          style={[styles.primaryButton, storageBusy && styles.disabled]}
          onPress={onToggleSaved}
        >
          <Text style={styles.primaryLabel}>
            {isSaved ? 'Remove from My Activities' : 'Add to My Activities'}
          </Text>
        </Pressable>
        {!!storageError && <Text accessibilityRole="alert" style={styles.error}>{storageError}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
