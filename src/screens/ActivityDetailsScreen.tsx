import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Activity } from '../data/activities';
import ActivityMapPreview from '../components/ActivityMapPreview';
import { detailStyles as styles } from '../services/detailStyles';

type Props = {
  activity: Activity;
  isSaved: boolean;
  storageBusy: boolean;
  storageError: string;
  onToggleSaved: () => void;
  onOpenMap: () => void;
};

export default function ActivityDetailsScreen({ activity, isSaved, storageBusy, storageError, onToggleSaved, onOpenMap }: Props) {
  const initial = (activity.organizerName || activity.title).charAt(0).toUpperCase();
  const services = activity.services?.length ? activity.services : [activity.category];

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <Text accessibilityRole="header" style={styles.title}>{activity.title}</Text>
            {!!activity.organizerName && <Text style={styles.text}>Hosted by {activity.organizerName}</Text>}
            <Text style={styles.muted}>{activity.location}</Text>
            <View style={styles.tags}>
              {(activity.languages ?? []).map((language) => (
                <Text key={language} style={styles.tag}>{language}</Text>
              ))}
            </View>
          </View>

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.text}>{activity.description}</Text>
          {!!activity.organizerAbout && <Text style={styles.muted}>{activity.organizerAbout}</Text>}

          {(activity.phone || activity.email) && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Contact information</Text>
              {!!activity.phone && (
                <>
                  <Text style={styles.label}>Phone</Text>
                  <Text style={styles.text}>{activity.phone}</Text>
                </>
              )}
              {!!activity.email && (
                <>
                  <Text style={styles.label}>Email</Text>
                  <Text style={styles.text}>{activity.email}</Text>
                </>
              )}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Services</Text>
          <View style={styles.tags}>
            {services.map((service) => (
              <Text key={service} style={styles.tag}>{service}</Text>
            ))}
          </View>

          <View style={styles.divider} />
          <Text style={styles.label}>Date and time</Text>
          <Text style={styles.text}>{activity.time}</Text>
          <Text style={styles.label}>Duration</Text>
          <Text style={styles.text}>{activity.duration}</Text>
          <Text style={styles.label}>Location</Text>
          <Text style={styles.text}>{activity.location}</Text>
          <Text style={styles.label}>Price</Text>
          <Text style={styles.price}>{activity.price}</Text>

          {!!activity.importantInfo && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Important information</Text>
              <Text style={styles.text}>{activity.importantInfo}</Text>
            </>
          )}

          {!!activity.included && (
            <View style={styles.informationBox}>
              <Text style={styles.sectionTitle}>Included</Text>
              <Text style={styles.text}>{activity.included}</Text>
            </View>
          )}

          {!!activity.bringWithYou && (
            <View style={styles.informationBox}>
              <Text style={styles.sectionTitle}>Bring with you</Text>
              <Text style={styles.text}>{activity.bringWithYou}</Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location on map</Text>
          {typeof activity.latitude === 'number' && typeof activity.longitude === 'number' ? (
            <ActivityMapPreview key={activity.id} latitude={activity.latitude} longitude={activity.longitude} title={activity.title} />
          ) : (
            <Text style={styles.muted}>Map coordinates have not been added for this activity.</Text>
          )}

          <Pressable style={styles.secondaryButton} accessibilityRole="button" onPress={onOpenMap}>
            <Text style={styles.secondaryText}>View on map</Text>
          </Pressable>
        </View>

        {!!storageError && <Text accessibilityRole="alert" style={styles.error}>{storageError}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={[styles.button, storageBusy && styles.disabled]} accessibilityRole="button" disabled={storageBusy} onPress={onToggleSaved}>
          <Text style={styles.buttonText}>{storageBusy ? 'Updating…' : isSaved ? 'Remove from My Activities' : 'Add to My Activities'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}