import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { getFoodById } from '../data/foodDatabase';

type FoodDetailScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'FoodDetail'>;
  route: RouteProp<RootStackParamList, 'FoodDetail'>;
};

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: '#52B788',
  Medium: '#F4A261',
  Hard: '#E63946',
};

export default function FoodDetailScreen({ navigation, route }: FoodDetailScreenProps) {
  const { foodId } = route.params;
  const food = getFoodById(foodId);

  if (!food) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorEmoji}>🔍</Text>
        <Text style={styles.errorTitle}>Recipe Not Found</Text>
        <Text style={styles.errorDesc}>
          No recipe was found for ID: {foodId}
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Banner */}
      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{food.category}</Text>
          </View>
          <Text style={styles.foodName}>{food.name}</Text>
          <Text style={styles.foodOrigin}>🌍 {food.origin}</Text>
          <Text style={styles.foodDescription}>{food.description}</Text>
        </View>
        {food.image && (
          <Image source={food.image} style={styles.heroImage} />
        )}
      </View>

      {/* Quick Info Cards */}
      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>⏱</Text>
          <Text style={styles.infoValue}>{food.prepTime}</Text>
          <Text style={styles.infoLabel}>Prep</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>🍳</Text>
          <Text style={styles.infoValue}>{food.cookTime}</Text>
          <Text style={styles.infoLabel}>Cook</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>👥</Text>
          <Text style={styles.infoValue}>{food.servings}</Text>
          <Text style={styles.infoLabel}>Servings</Text>
        </View>
        <View style={[styles.infoCard, { borderColor: DIFFICULTY_COLOR[food.difficulty] }]}>
          <Text style={styles.infoIcon}>📊</Text>
          <Text style={[styles.infoValue, { color: DIFFICULTY_COLOR[food.difficulty] }]}>
            {food.difficulty}
          </Text>
          <Text style={styles.infoLabel}>Level</Text>
        </View>
      </View>

      {/* Ingredients Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🛒 Ingredients</Text>
          <Text style={styles.sectionCount}>{food.ingredients.filter(i => !i.startsWith('//') ).length} items</Text>
        </View>
        <View style={styles.ingredientsList}>
          {food.ingredients.map((ingredient, index) => {
            if (ingredient.startsWith('//')) {
              // Section divider comment
              return (
                <Text key={index} style={styles.ingredientDivider}>
                  {ingredient.replace('//', '').trim()}
                </Text>
              );
            }
            return (
              <View key={index} style={styles.ingredientRow}>
                <View style={styles.ingredientBullet} />
                <Text style={styles.ingredientText}>{ingredient}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Instructions Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>👨‍🍳 Instructions</Text>
          <Text style={styles.sectionCount}>{food.instructions.length} steps</Text>
        </View>
        {food.instructions.map((step, index) => (
          <View key={index} style={styles.stepCard}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.scanAgainButton}
          onPress={() => navigation.navigate('Scanner')}
          activeOpacity={0.85}
        >
          <Text style={styles.scanAgainText}>📷  Scan Another</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.databaseButton}
          onPress={() => navigation.navigate('Database')}
          activeOpacity={0.85}
        >
          <Text style={styles.databaseText}>📖  Browse All</Text>
        </TouchableOpacity>
      </View>

      {/* Code Reference */}
      <View style={styles.codeRef}>
        <Text style={styles.codeRefLabel}>QR Code ID</Text>
        <Text style={styles.codeRefValue}>{food.id}</Text>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F4',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#F4F6F4',
  },
  errorEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1C2B20',
    marginBottom: 8,
  },
  errorDesc: {
    fontSize: 14,
    color: '#6B8F72',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#2D6A4F',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 30,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  hero: {
    backgroundColor: '#1B4332',
    paddingTop: 24,
    paddingBottom: 38,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroContent: {
    flex: 1,
  },
  heroImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
    marginLeft: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#40916C',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 12,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  foodName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    lineHeight: 36,
  },
  foodOrigin: {
    fontSize: 14,
    color: '#95D5B2',
    marginBottom: 12,
  },
  foodDescription: {
    fontSize: 14,
    color: '#D8F3DC',
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: -20,
    gap: 8,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  infoIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1B4332',
    textAlign: 'center',
  },
  infoLabel: {
    fontSize: 10,
    color: '#6B8F72',
    marginTop: 2,
    fontWeight: '500',
  },
  section: {
    marginHorizontal: 16,
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1B4332',
  },
  sectionCount: {
    fontSize: 13,
    color: '#6B8F72',
    fontWeight: '600',
  },
  ingredientsList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  ingredientDivider: {
    fontSize: 11,
    fontWeight: '700',
    color: '#52B788',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  ingredientBullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#52B788',
    marginTop: 7,
    marginRight: 10,
    flexShrink: 0,
  },
  ingredientText: {
    fontSize: 14,
    color: '#1C2B20',
    flex: 1,
    lineHeight: 21,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  stepNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    flexShrink: 0,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#1C2B20',
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 22,
    gap: 10,
  },
  scanAgainButton: {
    flex: 1,
    backgroundColor: '#1B4332',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#1B4332',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  scanAgainText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  databaseButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2D6A4F',
  },
  databaseText: {
    color: '#2D6A4F',
    fontSize: 14,
    fontWeight: '700',
  },
  codeRef: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#E8F5EE',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8F3DC',
  },
  codeRefLabel: {
    fontSize: 12,
    color: '#52B788',
    fontWeight: '600',
  },
  codeRefValue: {
    fontSize: 12,
    color: '#1B4332',
    fontWeight: '700',
  },
  bottomPadding: {
    height: 40,
  },
});
