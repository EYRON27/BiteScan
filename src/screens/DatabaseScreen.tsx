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
        activeOpacity={0.88}
      >
        {/* Card header */}
        <View style={[styles.cardHeader, { backgroundColor: color + '18' }]}>
          <Text style={[styles.cardCategory, { color }]}>{item.category}</Text>
          <View style={[styles.diffBadge, { backgroundColor: color }]}>
            <Text style={styles.diffText}>{item.difficulty}</Text>
          </View>
        </View>

        {/* Card body */}
        <View style={styles.cardBody}>
          <View style={styles.cardBodyRow}>
            <View style={styles.cardBodyText}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
            </View>
            {item.image && (
              <Image source={item.image} style={styles.cardImage} />
            )}
          </View>
          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{item.origin}</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{item.cookTime}</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>Serves {item.servings}</Text>
            </View>
          </View>
        </View>

        {/* Card footer */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardFooterText}>
            {item.ingredients.length} ingredients  |  {item.instructions.length} steps
          </Text>
          <View style={styles.arrowCircle}>
            <Text style={styles.arrowText}>{'>'}</Text>
          </View>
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
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes, origins..."
            placeholderTextColor="#A0ADB4"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>X</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter Chips */}
      <View style={styles.chipRowWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsCount}>
          {filteredItems.length} {filteredItems.length === 1 ? 'recipe' : 'recipes'}
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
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

      {/* Bottom Scan Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.scanBtn}
          onPress={() => navigation.navigate('Scanner')}
          activeOpacity={0.88}
        >
          <Text style={styles.scanBtnText}>Scan Food</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8F6',
  },

  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F4F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1A2E1A',
    padding: 0,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#CDD8CD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBtnText: {
    fontSize: 11,
    color: '#4A6B50',
    fontWeight: '700',
  },

  chipRowWrapper: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
  },
  chipRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
    flexDirection: 'row',
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 24,
    backgroundColor: '#F0F4F0',
    borderWidth: 1.5,
    borderColor: '#DDE8DD',
  },
  chipActive: {
    backgroundColor: '#1B4332',
    borderColor: '#1B4332',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A6B50',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },

  resultsRow: {
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8FA896',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    paddingTop: 2,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginBottom: 14,
    shadowColor: '#1B4332',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cardCategory: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  diffBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  diffText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 2,
  },
  cardBodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardBodyText: {
    flex: 1,
  },
  cardImage: {
    width: 56,
    height: 56,
    borderRadius: 10,
    marginLeft: 10,
    marginTop: 2,
  },
  cardName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A2E1A',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  cardDesc: {
    fontSize: 13,
    color: '#6B8F72',
    lineHeight: 19,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaPill: {
    backgroundColor: '#F0F4F0',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  metaPillText: {
    fontSize: 11,
    color: '#4A6B50',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F0',
  },
  cardFooterText: {
    fontSize: 12,
    color: '#9DB8A3',
    fontWeight: '500',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8F5EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 14,
    color: '#2D6A4F',
    fontWeight: '800',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A2E1A',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 14,
    color: '#6B8F72',
    textAlign: 'center',
  },

  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
  },
  scanBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1B4332',
    borderRadius: 18,
    paddingVertical: 17,
    shadowColor: '#1B4332',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  scanBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});
