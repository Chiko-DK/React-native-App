import React from "react";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SQLiteProvider } from "expo-sqlite";
import { migrateDbIfNeeded } from "@/lib/db";

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="sitboard.db"
      onInit={migrateDbIfNeeded} // runs our migration + seed code once
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
        </Stack>
      </GestureHandlerRootView>
    </SQLiteProvider>
  );
}
