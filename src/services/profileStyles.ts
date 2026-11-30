import { StyleSheet } from 'react-native';

const teal = '#007D77';

export const profileStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F6F5' },
  content: { paddingBottom: 24, width: '100%', maxWidth: 620, alignSelf: 'center' },

  // Header and account information
  banner: { height: 74, backgroundColor: teal },
  profileCard: {
    marginTop: -28, marginHorizontal: 16, marginBottom: 14, padding: 18,
    borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E9E8',
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  identityText: { flex: 1, gap: 4 },
  avatar: {
    width: 58, height: 58, borderRadius: 29, backgroundColor: '#DDF1EE',
    alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 20, fontWeight: '700', color: teal },
  name: { fontSize: 19, fontWeight: '700', color: '#18313C' },
  label: { fontSize: 12, color: '#677581', marginTop: 12, marginBottom: 4 },
  value: { fontSize: 15, color: '#18313C' },
  muted: { fontSize: 13, lineHeight: 20, color: '#5D6C77' },
  divider: { height: 1, backgroundColor: '#EBEEEE', marginTop: 14 },

  // Menu and edit form
  card: {
    marginHorizontal: 16, marginBottom: 14, padding: 16, gap: 8,
    borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E9E8',
  },
  menuRow: { minHeight: 44, justifyContent: 'center', paddingVertical: 8 },
  menuText: { fontSize: 15, color: '#18313C' },
  logout: { fontSize: 15, color: '#B12E31' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#18313C' },
  input: {
    minHeight: 46, borderWidth: 1, borderColor: '#DCE7E5',
    borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: '#18313C',
  },
  button: { minHeight: 46, padding: 12, borderRadius: 10, backgroundColor: teal, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  disabled: { opacity: 0.5 },
  link: { fontSize: 14, color: teal, fontWeight: '600' },
  message: { marginHorizontal: 20, marginBottom: 14, color: '#465961', fontSize: 14, lineHeight: 21 },

  // Settings sheet
  settingsHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#E4E9E8',
  },
  notificationRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  notificationCopy: { flex: 1, gap: 4 },
  settingsContent: { paddingTop: 20, width: '100%', maxWidth: 620, alignSelf: 'center' },

  // Activity tabs and cards
  tabs: { flexDirection: 'row', backgroundColor: '#EDF0F1', padding: 3, borderRadius: 10, marginTop: 6 },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, borderRadius: 8 },
  activeTab: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#29434C', textAlign: 'center' },
  empty: { textAlign: 'center', color: '#677581', paddingVertical: 30, fontSize: 14 },
  activity: { borderWidth: 1, borderColor: '#E5EBE9', borderRadius: 12, padding: 12, gap: 6, marginTop: 8 },
  badge: { fontSize: 12, color: teal, alignSelf: 'flex-start', backgroundColor: '#E4F3EF', padding: 5, borderRadius: 6 },
  planError: { color: '#B12E31', fontSize: 14, lineHeight: 20 },
  activityTitle: { fontSize: 16, color: '#18313C', fontWeight: '700' },
});
