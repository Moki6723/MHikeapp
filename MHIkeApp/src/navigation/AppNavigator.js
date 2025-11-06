import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainScreen from '../screens/MainScreen';
import HikeListScreen from '../screens/HikeListScreen';
import AddHikeScreen from '../screens/AddHikeScreen';
import EditHikeScreen from '../screens/EditHikeScreen';
import HikeDetailScreen from '../screens/HikeDetailScreen';
import AddObservationScreen from '../screens/AddObservationScreen';
import EditObservationScreen from '../screens/EditObservationScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerStyle: { backgroundColor: '#2E7D32' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="HikeList"
          component={HikeListScreen}
          options={{ title: 'My Hikes' }}
        />
        <Stack.Screen
          name="HikeDetail"
          component={HikeDetailScreen}
          options={{ title: 'Hike Details' }}
        />
        <Stack.Screen
          name="AddHike"
          component={AddHikeScreen}
          options={{ title: 'Add Hike' }}
        />
        <Stack.Screen
          name="EditHike"
          component={EditHikeScreen}
          options={{ title: 'Edit Hike' }}
        />
        <Stack.Screen
          name="AddObservation"
          component={AddObservationScreen}
          options={{ title: 'Add Observation' }}
        />
        <Stack.Screen
          name="EditObservation"
          component={EditObservationScreen}
          options={{ title: 'Edit Observation' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
