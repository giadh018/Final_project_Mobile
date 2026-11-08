import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { activities, categories } from '../data/activities';
import type { Activity, Category } from '../data/activities';
import { styles } from '../styles';

type Props = {
  savedIds: string[];
  storageError: string;
  onOpenActivity: (activity: Activity) => void;
  onOpenLogin: () => void;
};

export default function ExploreScreen({ savedIds, storageError, onOpenActivity, onOpenLogin }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [showMyActivities, setShowMyActivities] = useState(false);

  const query = search.trim().toLowerCase();
  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(query) ||
      activity.location.toLowerCase().includes(query);
    return matchesSearch && (category === null || activity.category === category);
  });
  const savedActivities = activities.filter((activity) => savedIds.includes(activity.id));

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

              <TextInput
                style={styles.input}
                placeholder="Search activities"
                placeholderTextColor="#637780"
                accessibilityLabel="Search activities"
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                returnKeyType="search"
              />

              <View style={styles.categories}>
                {categories.map((name) => (
                  <Pressable
                    key={name}
                    accessibilityRole="button"
                    accessibilityState={{ selected: category === name }}
                    style={[styles.category, category === name && styles.categorySelected]}
                    onPress={() => setCategory(category === name ? null : name)}
                  >
                    <Text style={styles.categoryName}>{name}</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={styles.wish}
                accessibilityRole="button"
                onPress={() => {
                  const index = Math.floor(Math.random() * activities.length);
                  onOpenActivity(activities[index]);
                }}
              >
                <Text style={styles.wishTitle}>Wish Well</Text>
                <Text style={styles.wishText}>A little inspiration for your next adventure</Text>
              </Pressable>

              <View style={styles.sectionRow}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {category ?? 'Popular activities'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  style={styles.linkButton}
                  onPress={() => {
                    setCategory(null);
                    setSearch('');
                  }}
                >
                  <Text style={styles.link}>See all</Text>
                </Pressable>
              </View>
            </>
          )
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {showMyActivities ? 'No saved activities yet.' : 'No matching activities.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.activityCard}
            accessibilityRole="button"
            onPress={() => onOpenActivity(item)}
          >
            <View style={styles.activityText}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.smallText}>{item.location}</Text>
              <Text style={styles.smallText}>{item.duration}</Text>
            </View>
            <Text style={styles.price}>{item.price}</Text>
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <Pressable
          style={[styles.tab, !showMyActivities && styles.activeTab]}
          accessibilityRole="tab"
          accessibilityState={{ selected: !showMyActivities }}
          onPress={() => setShowMyActivities(false)}
        >
          <Text style={styles.tabLabel}>Home</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, showMyActivities && styles.activeTab]}
          accessibilityRole="tab"
          accessibilityState={{ selected: showMyActivities }}
          onPress={() => setShowMyActivities(true)}
        >
          <Text style={styles.tabLabel}>My Activities</Text>
        </Pressable>
        <Pressable
          style={styles.tab}
          accessibilityRole="button"
          onPress={onOpenLogin}
        >
          <Text style={styles.tabLabel}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
