import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories } from '../data/activities';
import type { Activity, Category } from '../data/activities';
import { getEvents } from '../services/events';
import { styles } from '../styles';

type Props = {
  savedIds: string[];
  savedActivities: Activity[];
  storageError: string;
  onOpenActivity: (activity: Activity) => void;
  onOpenLogin: () => void;
  onOpenMap: (items: Activity[]) => void;
};

export default function ExploreScreen({ savedActivities, storageError, onOpenActivity, onOpenLogin, onOpenMap }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [showMyActivities, setShowMyActivities] = useState(false);
  const [events, setEvents] = useState<Activity[]>([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [hasMore, setHasMore] = useState(false);
  const [retry, setRetry] = useState(0);

  // Search after the user stops typing for 400 ms.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Load events and cancel outdated requests.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setApiError('');

      if (page === 1) {
        setEvents([]);
        setHasMore(false);
      }

      try {
        const result = await getEvents(query, page, controller.signal);
        if (!active) return;

        if (page === 1) {
          setEvents(result.events);
        } else {
          setEvents((previousEvents) => {
            const newEvents = result.events.filter((event) => !previousEvents.some((previous) => previous.id === event.id));
            return [...previousEvents, ...newEvents];
          });
        }

        setHasMore(result.hasMore);
      } catch {
        if (active) setApiError('Could not load events. Check your connection and try again.');
      } finally {
        clearTimeout(timer);
        if (active) setLoading(false);
      }
    }

    loadEvents();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page, retry]);

  const filteredActivities = events.filter((activity) => category === null || activity.category === category);

  function openRandomActivity() {
    if (events.length === 0) return;
    const index = Math.floor(Math.random() * events.length);
    onOpenActivity(events[index]);
  }

    return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={showMyActivities ? savedActivities : filteredActivities}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          showMyActivities ? (
            <View style={styles.intro}>
              <Text accessibilityRole="header" style={styles.heading}>My Activities</Text>
              <Text style={styles.muted}>Your personal plan</Text>
              {!!storageError && <Text style={styles.error}>{storageError}</Text>}
            </View>
          ) : (
            <>
              <View style={styles.intro}>
                <Text accessibilityRole="header" style={styles.logo}>frendi</Text>
                <Text style={styles.muted}>Find experiences near you</Text>
              </View>

              <TextInput style={styles.input} placeholder="Search events" placeholderTextColor="#637780" accessibilityLabel="Search events" value={search} onChangeText={setSearch} autoCorrect={false} returnKeyType="search" />

              <View style={styles.categories}>
                {categories.map((name) => (
                  <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: category === name }} style={[styles.category, category === name && styles.categorySelected]} onPress={() => setCategory(category === name ? null : name)}>
                    <Text style={styles.categoryName}>{name}</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable style={[styles.wish, (loading || events.length === 0) && styles.disabled]} accessibilityRole="button" disabled={loading || events.length === 0} onPress={openRandomActivity}>
                <Text style={styles.wishTitle}>Wish Well</Text>
                <Text style={styles.wishText}>A little inspiration for your next adventure</Text>
              </Pressable>

              <View style={styles.sectionRow}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>{category ?? 'Helsinki events'}</Text>
                <Pressable accessibilityRole="button" style={styles.linkButton} onPress={() => { setCategory(null); setSearch(''); }}>
                  <Text style={styles.link}>See all</Text>
                </Pressable>
              </View>
            </>
          )
        }
        ListEmptyComponent={
          showMyActivities ? (
            <Text style={styles.empty}>No saved activities yet.</Text>
          ) : !loading && !apiError ? (
            <Text style={styles.empty}>No matching events in the loaded results.</Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable style={styles.activityCard} accessibilityRole="button" onPress={() => onOpenActivity(item)}>
            <View style={styles.activityText}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.smallText}>{item.location}</Text>
              <Text style={styles.smallText}>{item.time}</Text>
              <Text style={styles.smallText}>{item.duration}</Text>
            </View>
            <Text style={styles.price}>{item.price}</Text>
          </Pressable>
        )}
        ListFooterComponent={
          !showMyActivities ? (
            <View>
              {loading && <ActivityIndicator accessibilityLabel="Loading events" color="#007D77" style={{ marginVertical: 16 }} />}

              {!!apiError && (
                <>
                  <Text accessibilityRole="alert" style={styles.error}>{apiError}</Text>
                  <Pressable style={styles.linkButton} accessibilityRole="button" onPress={() => setRetry((previous) => previous + 1)}>
                    <Text style={styles.link}>Try again</Text>
                  </Pressable>
                </>
              )}

              {hasMore && !apiError && (
                <Pressable style={styles.linkButton} accessibilityRole="button" disabled={loading} onPress={() => setPage((previous) => previous + 1)}>
                  <Text style={styles.link}>Load more</Text>
                </Pressable>
              )}

              <Text style={[styles.smallText, { marginVertical: 16 }]}>Event data: City of Helsinki Linked Events. Licence: CC BY 4.0.</Text>
            </View>
          ) : undefined
        }
      />

      <View style={styles.footer}>
        <Pressable style={[styles.tab, !showMyActivities && styles.activeTab]} accessibilityRole="tab" accessibilityState={{ selected: !showMyActivities }} onPress={() => setShowMyActivities(false)}>
          <Text style={styles.tabLabel}>Home</Text>
        </Pressable>

        <Pressable style={styles.tab} accessibilityRole="button" onPress={() => onOpenMap(showMyActivities ? savedActivities : filteredActivities)}>
          <Text style={styles.tabLabel}>Map</Text>
        </Pressable>

        <Pressable style={[styles.tab, showMyActivities && styles.activeTab]} accessibilityRole="tab" accessibilityState={{ selected: showMyActivities }} onPress={() => setShowMyActivities(true)}>
          <Text style={styles.tabLabel}>My Activities</Text>
        </Pressable>

        <Pressable style={styles.tab} accessibilityRole="button" onPress={onOpenLogin}>
          <Text style={styles.tabLabel}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}