import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ListRenderItemInfo,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, FoodItem } from '../types';
import { FOOD_DATABASE, searchFoods } from '../data/foodDatabase';

type DatabaseScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Database'>;
};

const ALL_CATEGORIES = ['All', ...Array.from(new Set(FOOD_DATABASE.map((f) => f.category)))];

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: '#27AE60',
  Medium: '#F39C12',
  Hard: '#E74C3C',
};

export default function DatabaseScreen({ navigation }: DatabaseScreenProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredItems = useMemo(() => {
    let items = query.trim() ? searchFoods(query) : FOOD_DATABASE;
    if (activeCategory !== 'All') {
      items = items.filter((item) => item.category === activeCategory);
    }
    return items;
  }, [query, activeCategory]);

  const renderItem = ({ item }: ListRenderItemInfo<FoodItem>) => {
    const color = DIFFICULTY_COLOR[item.difficulty] ?? '#27AE60';
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('FoodDetail', { foodId: item.id })}
        activeOpacity={0.75}
      >
        {/* Left color indicator */}
        <View style={[styles.cardAccent, { backgroundColor: color }]} />

        {/* Card content */}
        <View style={styles.cardContent}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardName}>{item.name}</Text>
            {item.image && (
              <Image source={item.image} style={styles.cardImage} />
            )}
          </View>
          <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

          {/* Meta row */}
          <View style={styles.metaRow}>
            <View style={styles.metaTag}>
              <Text style={styles.metaTagText}>{item.category}</Text>
            </View>
            <View style={styles.metaTag}>
              <Text style={styles.metaTagText}>{item.origin}</Text>
            </View>
            <View style={styles.metaTag}>
              <Text style={styles.metaTagText}>{item.cookTime}</Text>
            </View>
            <View style={[styles.metaTag, { backgroundColor: color }]}>
              <Text style={[styles.metaTagText, { color: '#FFFFFF' }]}>{item.difficulty}</Text>
            </View>
          </View>

          <Text style={styles.cardFooter}>
            {item.ingredients.length} ingredients  ·  {item.instructions.length} steps
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No Recipes Found</Text>
      <Text style={styles.emptyDesc}>Try a different search term or category.</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E8E8E8" />

      {/* MIT App Inventor-style Title Bar */}
      <View style={styles.titleBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>◄ Back</Text>
        </TouchableOpacity>
        <Text style={styles.titleBarText}>Recipe Database</Text>
      </View>

      {/* Search Bar — MIT App Inventor plain input style */}
      <View style={styles.searchWrapper}>
        <Text style={styles.searchLabel}>Search:</Text>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Recipe name, origin..."
            placeholderTextColor="#999999"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter — MIT App Inventor horizontal button group */}
      <View style={styles.filterWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterBtn, active && styles.filterBtnActive]}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.75}
              >
                <Text style={[styles.filterBtnText, active && styles.filterBtnTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsCount}>
          Showing {filteredItems.length} {filteredItems.length === 1 ? 'recipe' : 'recipes'}
          {activeCategory !== 'All' ? ` · ${activeCategory}` : ''}
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      {/* Bottom Scan Button — MIT App Inventor full-width action button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.scanBtn}
          onPress={() => navigation.navigate('Scanner')}
          activeOpacity={0.75}
        >
          <Text style={styles.scanBtnText}>📷  Scan Food</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },

  // MIT App Inventor title bar
  titleBar: {
    backgroundColor: '#2C2C2C',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    backgroundColor: '#444444',
    borderWidth: 1,
    borderColor: '#666666',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  titleBarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // Search input — MIT App Inventor plain bordered input
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: '#CCCCCC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#AAAAAA',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#222222',
    paddingVertical: 7,
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#DDDDDD',
    borderWidth: 1,
    borderColor: '#AAAAAA',
  },
  clearBtnText: {
    fontSize: 12,
    color: '#444444',
    fontWeight: 'bold',
  },

  // Category filter buttons — MIT App Inventor button group
  filterWrapper: {
    backgroundColor: '#DDDDDD',
    borderBottomWidth: 2,
    borderBottomColor: '#CCCCCC',
    paddingVertical: 6,
  },
  filterRow: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 6,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 2,
    borderColor: '#AAAAAA',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  filterBtnActive: {
    backgroundColor: '#006B3C',
    borderColor: '#004D2B',
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333333',
  },
  filterBtnTextActive: {
    color: '#FFFFFF',
  },

  // Results count
  resultsRow: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F0F0F0',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  resultsCount: {
    fontSize: 12,
    color: '#555555',
    fontWeight: '600',
  },

  listContent: {
    padding: 10,
    paddingBottom: 90,
  },

  // MIT App Inventor list card — flat with left accent bar
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    marginBottom: 8,
    flexDirection: 'row',
    borderRadius: 2,
  },
  cardAccent: {
    width: 6,
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  cardImage: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    marginLeft: 8,
  },
  cardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111111',
    flex: 1,
  },
  cardDesc: {
    fontSize: 13,
    color: '#555555',
    lineHeight: 18,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 8,
  },
  metaTag: {
    backgroundColor: '#EEEEEE',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 2,
  },
  metaTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#444444',
  },
  cardFooter: {
    fontSize: 12,
    color: '#888888',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#666666',
  },

  // Bottom action bar — MIT App Inventor full-width button
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E8E8E8',
    borderTopWidth: 2,
    borderTopColor: '#CCCCCC',
    padding: 10,
  },
  scanBtn: {
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 4,
  },
  scanBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
