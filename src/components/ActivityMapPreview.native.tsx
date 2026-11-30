import MapView, { Marker } from 'react-native-maps';

type Props = { latitude: number; longitude: number; title: string };

export default function ActivityMapPreview({ latitude, longitude, title }: Props) {
  return (
    <MapView
      style={{ height: 160, width: '100%' }}
      scrollEnabled={false}
      zoomEnabled={false}
      initialRegion={{ latitude, longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
    >
      <Marker coordinate={{ latitude, longitude }} title={title} />
    </MapView>
  );
}