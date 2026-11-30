import { Text } from 'react-native';

type Props = { latitude: number; longitude: number; title: string };

export default function ActivityMapPreview(_props: Props) {
  return <Text>Open Frendi on your phone to preview the map.</Text>;
}