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
      <StatusBar barStyle="light-content" backgroundColor="#1B4332" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.appTitle}>BiteScan</Text>
            <Text style={styles.appSubtitle}>Scan. Cook. Enjoy.</Text>
          </View>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>BS</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Scan Card */}
        <View style={styles.scanCard}>
          <Text style={styles.scanCardEyebrow}>READY TO COOK?</Text>
          <Text style={styles.scanCardTitle}>{'Scan your food\nor browse recipes'}</Text>

          <View style={styles.scanBtnRow}>
            <TouchableOpacity
              style={styles.scanBtn}
              onPress={() => navigation.navigate('Scanner')}
              activeOpacity={0.88}
            >
              <Text style={styles.scanBtnText}>Scan Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Database')}
              activeOpacity={0.88}
            >
              <Text style={styles.browseBtnText}>Browse All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { num: String(FOOD_DATABASE.length), label: 'Recipes' },
            { num: String(categories.length), label: 'Categories' },
            { num: '100%', label: 'Offline' },
          ].map(({ num, label }) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statNumber}>{num}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Featured Recipes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Recipes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Database')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {featuredItems.map((item) => {
            const color = DIFFICULTY_COLOR[item.difficulty] ?? '#27AE60';
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.featuredCard}
                onPress={() => navigation.navigate('FoodDetail', { foodId: item.id })}
                activeOpacity={0.88}
              >
                {item.image && (
                  <Image source={item.image} style={styles.featuredImage} />
                )}
                {!item.image && (
                  <View style={[styles.featuredAccent, { backgroundColor: color }]} />
                )}
                <View style={styles.featuredBody}>
                  <Text style={styles.featuredName}>{item.name}</Text>
                  <Text style={styles.featuredMeta}>{item.origin}  |  {item.cookTime}</Text>
                </View>
                <View style={[styles.featuredBadge, { backgroundColor: color + '22' }]}>
                  <Text style={[styles.featuredBadgeText, { color }]}>{item.difficulty}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* How It Works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepsCard}>
            {[
              { step: '1', label: 'Open BiteScan', desc: 'Launch the app on your device.' },
              { step: '2', label: 'Tap Scan Now', desc: 'Activate your camera.' },
              { step: '3', label: 'Point at food', desc: 'Scan a QR code, barcode, or food photo.' },
              { step: '4', label: 'Cook away!', desc: 'Follow the step-by-step recipe.' },
            ].map(({ step, label, desc }, i, arr) => (
              <View key={step} style={[styles.stepRow, i < arr.length - 1 && styles.stepRowBorder]}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNumber}>{step}</Text>
                </View>
                <View style={styles.stepText}>
                  <Text style={styles.stepLabel}>{label}</Text>
                  <Text style={styles.stepDesc}>{desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.footer}>BiteScan - Offline Kitchen Assistant</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1B4332',
  },

  header: {
    backgroundColor: '#1B4332',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 28,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  appSubtitle: {
    fontSize: 13,
    color: '#95D5B2',
    marginTop: 3,
    letterSpacing: 0.5,
  },
  logoBadge: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#40916C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  content: {
    flex: 1,
    backgroundColor: '#F6F8F6',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -14,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  scanCard: {
    margin: 18,
    backgroundColor: '#1B4332',
    borderRadius: 22,
    padding: 22,
    shadowColor: '#1B4332',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  scanCardEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#74C69D',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  scanCardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 30,
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  scanBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  scanBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#52B788',
    borderRadius: 14,
    paddingVertical: 15,
    shadowColor: '#52B788',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  scanBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  browseBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  browseBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 18,
    gap: 10,
    marginBottom: 4,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderTopWidth: 3,
    borderTopColor: '#52B788',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1B4332',
  },
  statLabel: {
    fontSize: 10,
    color: '#8FA896',
    marginTop: 3,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },

  section: {
    marginHorizontal: 18,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A2E1A',
    letterSpacing: -0.2,
  },
  seeAll: {
    fontSize: 13,
    color: '#40916C',
    fontWeight: '700',
  },

  featuredCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  featuredAccent: {
    width: 5,
    alignSelf: 'stretch',
  },
  featuredImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginLeft: 12,
    marginVertical: 10,
  },
  featuredBody: {
    flex: 1,
    padding: 14,
  },
  featuredName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A2E1A',
    marginBottom: 3,
  },
  featuredMeta: {
    fontSize: 12,
    color: '#8FA896',
    fontWeight: '500',
  },
  featuredBadge: {
    marginRight: 14,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  featuredBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  stepsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 14,
  },
  stepRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F0',
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1B4332',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A2E1A',
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: '#8FA896',
    lineHeight: 17,
  },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#B2C0B4',
    marginTop: 28,
    marginBottom: 8,
    fontWeight: '500',
  },
});
