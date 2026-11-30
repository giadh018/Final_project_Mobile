import { StyleSheet } from 'react-native';

const teal = '#007D77';

export const detailStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F6F5' },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  card: { padding: 18, gap: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E9E8', borderRadius: 16 },

  // Activity and organiser
  header: { alignItems: 'center', gap: 8 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#DDF1EE', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30, fontWeight: '700', color: teal },
  title: { fontSize: 24, fontWeight: '700', color: '#18313C', textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#18313C' },
  label: { fontSize: 12, color: '#677581', marginTop: 6 },
  text: { fontSize: 15, lineHeight: 22, color: '#18313C' },
  muted: { fontSize: 13, lineHeight: 20, color: '#5D6C77' },
  price: { fontSize: 17, fontWeight: '700', color: teal },
  divider: { height: 1, backgroundColor: '#EBEEEE', marginVertical: 6 },

  // Services and preparation
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  tag: { backgroundColor: '#E4F3EF', color: teal, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, fontSize: 12 },
  informationBox: { backgroundColor: '#EFF8F6', padding: 12, borderRadius: 10, gap: 5 },

  // Actions
  secondaryButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  secondaryText: { color: teal, fontSize: 15, fontWeight: '700' },
  footer: { padding: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: '#E4E9E8' },
  button: { minHeight: 48, backgroundColor: teal, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 12 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  disabled: { opacity: 0.5 },
  error: { color: '#B12E31', fontSize: 14 },
});