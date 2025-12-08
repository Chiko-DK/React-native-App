// app/sitter/(tabs)/_layout.tsx
import React from "react";
import { Tabs } from "expo-router";
import { House, List, User } from "lucide-react-native";

export default function SitterTabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Swipe",
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="list"
        options={{
          title: "Listings",
          tabBarIcon: ({ color, size }) => <List color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
      
    </Tabs>
  );
}
