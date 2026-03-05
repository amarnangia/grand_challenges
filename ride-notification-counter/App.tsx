import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import RideScreen from './RideScreen';
import DataScreen from './DataScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#8E8E93',
          headerShown: true,
        }}
      >
        <Tab.Screen 
          name="Ride" 
          component={RideScreen}
          options={{
            title: 'Ride Counter',
            tabBarLabel: 'Ride',
          }}
        />
        <Tab.Screen 
          name="Data" 
          component={DataScreen}
          options={{
            title: 'Ride Data',
            tabBarLabel: 'Data',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
