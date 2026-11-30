import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Activity } from '../data/activities';

type Props = {
  activity?: Activity;
  activities: Activity[];
  onOpenActivity: (activity: Activity) => void;
};

export default function MapScreen({ activity, activities, onOpenActivity }: Props) {
  const items = activity ? [activity] : activities;
  const places = items.filter((item) =>
    typeof item.latitude === 'number' && typeof item.longitude === 'number' &&
    Number.isFinite(item.latitude) && Number.isFinite(item.longitude) &&
    Math.abs(item.latitude) <= 90 && Math.abs(item.longitude) <= 180
  );
  const firstPlace = places[0];

  return (
    <View style={styles.screen}>
      <Text style={styles.message}>
        {places.length > 0
          ? `${places.length} events on the map. Tap a pin, then its title to view details.`
          : activity ? 'This event has no map coordinates.' : 'No events with map coordinates in this list.'}
      </Text>

      <MapView
        style={styles.map}
        initialRegion={{ latitude: firstPlace?.latitude ?? 60.1699, longitude: firstPlace?.longitude ?? 24.9384, latitudeDelta: activity ? 0.015 : 0.1, longitudeDelta: activity ? 0.015 : 0.1 }}
      >
        {places.map((item) => (
          <Marker key={item.id} coordinate={{ latitude: item.latitude!, longitude: item.longitude! }} title={item.title} description={item.location} onCalloutPress={() => onOpenActivity(item)} />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  message: { padding: 12, backgroundColor: '#F2F6F5', color: '#263F4B' },
  map: { flex: 1 },
});