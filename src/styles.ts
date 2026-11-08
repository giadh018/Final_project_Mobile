import { StyleSheet } from 'react-native';

export const teal = '#007D77';

export const styles = StyleSheet.create({
  // Shared layout and text
  screen: { flex: 1, backgroundColor: '#F2F6F5' },
  content: { padding: 18, width: '100%', maxWidth: 620, alignSelf: 'center' },
  intro: { gap: 4, marginBottom: 14 },
  logo: { fontSize: 32, fontWeight: '800', color: teal },
  heading: { fontSize: 26, fontWeight: '800', color: '#152E3A' },
  muted: { color: '#49616C', fontSize: 14, lineHeight: 21 },
  bodyText: { color: '#263F4B', fontSize: 15, lineHeight: 22 },
  input: {
    minHeight: 47,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE7E5',
    paddingHorizontal: 13,
    fontSize: 16,
    color: '#152E3A',
  },

  // Explore and My Activities
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    marginTop: 12,
  },
  category: {
    width: '32%',
    minHeight: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categorySelected: { backgroundColor: '#DDF1EE', borderColor: teal },
  categoryName: { fontSize: 12, fontWeight: '700', color: '#263F4B' },
  wish: {
    marginTop: 12,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#7648A7',
  },
  wishTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  wishText: { fontSize: 12, lineHeight: 18, color: '#FFFFFF' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: '#152E3A' },
  linkButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 },
  link: { color: '#006C67', fontWeight: '700', fontSize: 14, textAlign: 'center' },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
    marginBottom: 9,
  },
  activityText: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#152E3A' },
  smallText: { fontSize: 12, lineHeight: 17, color: '#49616C' },
  price: { fontSize: 14, fontWeight: '800', color: '#006C67' },
  empty: { color: '#49616C', paddingVertical: 14 },
  footer: {
    flexDirection: 'row', width: '100%', maxWidth: 620, alignSelf: 'center',
    paddingHorizontal: 12, paddingVertical: 7, backgroundColor: '#FFFFFF',
    borderTopWidth: 1, borderColor: '#DCE7E5', gap: 4,
  },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#DDF1EE' },
  tabLabel: { color: '#006C67', fontWeight: '700', fontSize: 13, textAlign: 'center' },

  // Activity details and account forms
  detailCard: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, gap: 8, marginBottom: 12 },
  keyboardArea: { flex: 1 },
  accountContent: {
    padding: 20, gap: 10, width: '100%', maxWidth: 440, alignSelf: 'center',
  },
  form: { gap: 7 },
  fieldLabel: { fontSize: 14, color: '#263F4B', fontWeight: '700', marginTop: 3 },
  primaryButton: {
    backgroundColor: teal, minHeight: 47, padding: 12, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  disabled: { opacity: 0.55 },
  error: { color: '#9B3225', fontSize: 14, lineHeight: 20, marginTop: 4 },
  demoNote: { color: '#49616C', textAlign: 'center', fontSize: 12 },
});
