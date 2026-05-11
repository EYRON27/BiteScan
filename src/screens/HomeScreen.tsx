import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { FOOD_DATABASE } from '../data/foodDatabase';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: '#27AE60',
  Medium: '#F39C12',
  Hard: '#E74C3C',
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const featuredItems = FOOD_DATABASE.slice(0, 3);
  const categories = Array.from(new Set(FOOD_DATABASE.map((f) => f.category)));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#E8E8E8" />

      {/* MIT App Inventor-style Title Bar */}
      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>BiteScan</Text>
        <Text style={styles.titleBarSub}>Scan. Cook. Enjoy.</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Main Action Buttons — MIT App Inventor style: blocky, rectangular */}
        <View style={styles.mainButtonsSection}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Scanner')}
            activeOpacity={0.75}
          >
            <Text style={styles.primaryBtnText}>📷  Scan Now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('Database')}
            activeOpacity={0.75}
          >
            <Text style={styles.secondaryBtnText}>📖  Browse Recipes</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Table — MIT App Inventor-style labeled boxes */}
        <View style={styles.labelBox}>
          <Text style={styles.labelBoxTitle}>App Info</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCell}>
              <Text style={styles.statNumber}>{FOOD_DATABASE.length}</Text>
              <Text style={styles.statLabel}>Recipes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={styles.statNumber}>{categories.length}</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={styles.statNumber}>100%</Text>
              <Text style={styles.statLabel}>Offline</Text>
            </View>
          </View>
        </View>

        {/* Featured Recipes — MIT App Inventor list view style */}
        <View style={styles.labelBox}>
          <View style={styles.labelBoxHeader}>
            <Text style={styles.labelBoxTitle}>Featured Recipes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Database')}>
              <Text style={styles.seeAllLink}>See All »</Text>
            </TouchableOpacity>
          </View>

          {featuredItems.map((item) => {
            const color = DIFFICULTY_COLOR[item.difficulty] ?? '#27AE60';
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.listItem}
                onPress={() => navigation.navigate('FoodDetail', { foodId: item.id })}
                activeOpacity={0.75}
              >
                {item.image && (
                  <Image source={item.image} style={styles.listItemImage} />
                )}
                {!item.image && (
                  <View style={[styles.listItemColorBlock, { backgroundColor: color }]} />
                )}
                <View style={styles.listItemBody}>
                  <Text style={styles.listItemName}>{item.name}</Text>
                  <Text style={styles.listItemMeta}>{item.origin}  |  {item.cookTime}</Text>
                </View>
                <View style={[styles.diffTag, { backgroundColor: color }]}>
                  <Text style={styles.diffTagText}>{item.difficulty}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* How It Works — MIT App Inventor step-by-step list */}
        <View style={styles.labelBox}>
          <Text style={styles.labelBoxTitle}>How It Works</Text>
          {[
            { step: '1', label: 'Open BiteScan', desc: 'Launch the app on your device.' },
            { step: '2', label: 'Tap Scan Now', desc: 'Activate your camera.' },
            { step: '3', label: 'Point at food', desc: 'Scan a QR code, barcode, or food photo.' },
            { step: '4', label: 'Cook away!', desc: 'Follow the step-by-step recipe.' },
          ].map(({ step, label, desc }, i, arr) => (
            <View key={step} style={[styles.stepRow, i < arr.length - 1 && styles.stepRowBorder]}>
              <View style={styles.stepNumBox}>
                <Text style={styles.stepNum}>{step}</Text>
              </View>
              <View style={styles.stepTextBlock}>
                <Text style={styles.stepLabel}>{label}</Text>
                <Text style={styles.stepDesc}>{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footer}>BiteScan - Offline Kitchen Assistant</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },

  // MIT App Inventor title bar — dark bar with white text
  titleBar: {
    backgroundColor: '#2C2C2C',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#111111',
  },
  titleBarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  titleBarSub: {
    fontSize: 11,
    color: '#AAAAAA',
    marginTop: 1,
  },

  content: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 8,
  },

  // Main action buttons — MIT style: full-width, rectangular, no border-radius
  mainButtonsSection: {
    marginHorizontal: 12,
    marginTop: 10,
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 4,
  },
  primaryBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#006B3C',
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 4,
  },
  secondaryBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006B3C',
    letterSpacing: 0.3,
  },

  // MIT App Inventor "label box" — visible bordered group container
  labelBox: {
    marginHorizontal: 12,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 4,
  },
  labelBoxTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    backgroundColor: '#DDDDDD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  labelBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#DDDDDD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  seeAllLink: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#006B3C',
  },

  // Stats row inside a labelBox
  statsRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#DDDDDD',
  },
  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#006B3C',
  },
  statLabel: {
    fontSize: 12,
    color: '#555555',
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
  },

  // MIT App Inventor list item — horizontal row with left color block
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
  },
  listItemColorBlock: {
    width: 8,
    alignSelf: 'stretch',
  },
  listItemImage: {
    width: 56,
    height: 56,
    marginLeft: 0,
  },
  listItemBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  listItemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 2,
  },
  listItemMeta: {
    fontSize: 12,
    color: '#777777',
  },
  diffTag: {
    marginRight: 12,
    borderRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  diffTagText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // How It Works steps
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  stepRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  stepNumBox: {
    width: 34,
    height: 34,
    borderRadius: 2,
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNum: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepTextBlock: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: '#666666',
  },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#888888',
    marginTop: 20,
    marginBottom: 8,
  },
});
