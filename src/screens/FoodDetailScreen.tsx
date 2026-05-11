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
    <View style={styles.wrapper}>
      {/* MIT App Inventor Title Bar */}
      <View style={styles.titleBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>◄ Back</Text>
        </TouchableOpacity>
        <Text style={styles.titleBarText} numberOfLines={1}>{food.name}</Text>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero Info Block — MIT App Inventor labeled info panel */}
        <View style={styles.heroBox}>
          <View style={styles.heroContent}>
            <View style={styles.heroTopRow}>
              <View style={[styles.categoryTag, { backgroundColor: DIFFICULTY_COLOR[food.difficulty] }]}>
                <Text style={styles.categoryTagText}>{food.difficulty}</Text>
              </View>
              <View style={styles.categoryTagOutline}>
                <Text style={styles.categoryTagOutlineText}>{food.category}</Text>
              </View>
            </View>
            <Text style={styles.foodName}>{food.name}</Text>
            <Text style={styles.foodOrigin}>🌍 {food.origin}</Text>
            <Text style={styles.foodDescription}>{food.description}</Text>
          </View>
          {food.image && (
            <Image source={food.image} style={styles.heroImage} />
          )}
        </View>

        {/* Quick Info — MIT App Inventor table grid */}
        <View style={styles.labelBox}>
          <Text style={styles.labelBoxTitle}>Recipe Details</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoCell}>
              <Text style={styles.infoIcon}>⏱</Text>
              <Text style={styles.infoValue}>{food.prepTime}</Text>
              <Text style={styles.infoLabel}>Prep Time</Text>
            </View>
            <View style={styles.infoCellDivider} />
            <View style={styles.infoCell}>
              <Text style={styles.infoIcon}>🍳</Text>
              <Text style={styles.infoValue}>{food.cookTime}</Text>
              <Text style={styles.infoLabel}>Cook Time</Text>
            </View>
            <View style={styles.infoCellDivider} />
            <View style={styles.infoCell}>
              <Text style={styles.infoIcon}>👥</Text>
              <Text style={styles.infoValue}>{food.servings}</Text>
              <Text style={styles.infoLabel}>Servings</Text>
            </View>
          </View>
        </View>

        {/* Ingredients — MIT App Inventor list box */}
        <View style={styles.labelBox}>
          <View style={styles.labelBoxHeader}>
            <Text style={styles.labelBoxTitle}>🛒 Ingredients</Text>
            <Text style={styles.labelBoxCount}>{food.ingredients.filter(i => !i.startsWith('//') ).length} items</Text>
          </View>
          <View style={styles.ingredientsList}>
            {food.ingredients.map((ingredient, index) => {
              if (ingredient.startsWith('//')) {
                return (
                  <Text key={index} style={styles.ingredientDivider}>
                    — {ingredient.replace('//', '').trim()} —
                  </Text>
                );
              }
              return (
                <View key={index} style={styles.ingredientRow}>
                  <Text style={styles.ingredientBullet}>■</Text>
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Instructions — MIT App Inventor numbered list box */}
        <View style={styles.labelBox}>
          <View style={styles.labelBoxHeader}>
            <Text style={styles.labelBoxTitle}>👨‍🍳 Instructions</Text>
            <Text style={styles.labelBoxCount}>{food.instructions.length} steps</Text>
          </View>
          <View style={styles.instructionsList}>
            {food.instructions.map((step, index) => (
              <View key={index} style={[styles.stepRow, index < food.instructions.length - 1 && styles.stepRowBorder]}>
                <View style={styles.stepNumBox}>
                  <Text style={styles.stepNum}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* QR Code Reference */}
        <View style={styles.codeRef}>
          <Text style={styles.codeRefLabel}>QR Code ID:</Text>
          <Text style={styles.codeRefValue}>{food.id}</Text>
        </View>

        {/* Action Buttons — MIT App Inventor rectangular buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.scanAgainButton}
            onPress={() => navigation.navigate('Scanner')}
            activeOpacity={0.75}
          >
            <Text style={styles.scanAgainText}>📷  Scan Another</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.databaseButton}
            onPress={() => navigation.navigate('Database')}
            activeOpacity={0.75}
          >
            <Text style={styles.databaseText}>📖  Browse All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },
  container: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#E8E8E8',
  },
  errorEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 8,
  },
  errorDesc: {
    fontSize: 14,
    color: '#555555',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    borderRadius: 4,
    paddingVertical: 13,
    paddingHorizontal: 30,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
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
    flex: 1,
  },

  // Hero food info panel
  heroBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    margin: 10,
    borderRadius: 2,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroContent: {
    flex: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  categoryTag: {
    borderRadius: 2,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryTagText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryTagOutline: {
    borderRadius: 2,
    borderWidth: 2,
    borderColor: '#AAAAAA',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryTagOutlineText: {
    color: '#444444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  foodName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 4,
  },
  foodOrigin: {
    fontSize: 13,
    color: '#555555',
    marginBottom: 8,
  },
  foodDescription: {
    fontSize: 13,
    color: '#444444',
    lineHeight: 20,
  },
  heroImage: {
    width: 90,
    height: 90,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    marginLeft: 12,
  },

  // MIT App Inventor label box
  labelBox: {
    marginHorizontal: 10,
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 2,
  },
  labelBoxTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    backgroundColor: '#DDDDDD',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  labelBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#DDDDDD',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  labelBoxCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555555',
  },

  // Info grid
  infoGrid: {
    flexDirection: 'row',
    paddingVertical: 14,
  },
  infoCell: {
    flex: 1,
    alignItems: 'center',
  },
  infoCellDivider: {
    width: 1,
    backgroundColor: '#DDDDDD',
  },
  infoIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#111111',
    textAlign: 'center',
  },
  infoLabel: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
    textTransform: 'uppercase',
    fontWeight: '600',
  },

  // Ingredients list
  ingredientsList: {
    padding: 12,
  },
  ingredientDivider: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#006B3C',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 10,
    marginBottom: 6,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  ingredientBullet: {
    fontSize: 8,
    color: '#006B3C',
    marginTop: 4,
    marginRight: 8,
    flexShrink: 0,
  },
  ingredientText: {
    fontSize: 14,
    color: '#222222',
    flex: 1,
    lineHeight: 20,
  },

  // Instructions list
  instructionsList: {
    padding: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 12,
    marginBottom: 12,
  },
  stepRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  stepNumBox: {
    width: 30,
    height: 30,
    borderRadius: 2,
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    flexShrink: 0,
    marginTop: 1,
  },
  stepNum: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#222222',
    lineHeight: 21,
  },

  // QR code ref
  codeRef: {
    marginHorizontal: 10,
    marginTop: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 2,
    padding: 10,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  codeRefLabel: {
    fontSize: 12,
    color: '#555555',
    fontWeight: 'bold',
  },
  codeRefValue: {
    fontSize: 12,
    color: '#222222',
    fontWeight: '600',
    fontFamily: 'monospace',
  },

  // Action buttons
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: 10,
    marginTop: 10,
    gap: 8,
  },
  scanAgainButton: {
    flex: 1,
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: 'center',
  },
  scanAgainText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  databaseButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#006B3C',
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: 'center',
  },
  databaseText: {
    color: '#006B3C',
    fontSize: 14,
    fontWeight: 'bold',
  },

  bottomPadding: {
    height: 40,
  },
});
