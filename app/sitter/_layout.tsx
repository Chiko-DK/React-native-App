import React from "react";
import { Stack } from "expo-router";

export default function SitterStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Tabs group */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="listings/[id]"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
