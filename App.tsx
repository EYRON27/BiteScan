import React from 'react';
import { enableScreens } from 'react-native-screens';
import AppNavigator from './src/navigation/AppNavigator';

enableScreens(false);

export default function App() {
  return <AppNavigator />;
}
