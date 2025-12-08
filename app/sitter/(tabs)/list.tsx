// app/sitter/(tabs)/list.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { MapPin, Calendar } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import { getBrowseListings, type Listing } from "@/lib/listingSchema";

export default function ListingListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();

  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    const loadListings = async () => {
      try {
        const rows = await getBrowseListings(db);
        setListings(rows);
      } catch (err) {
        console.error("Failed to load listings in list view:", err);
      }
    };

    loadListings();
  }, [db]);

  const renderItem = ({ item }: { item: Listing }) => (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/sitter/listings/[id]",
          params: { id: String(item.id) },
        })
      }
      activeOpacity={0.8}
    >
      <View
        style={{
          padding: 16,
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
            marginBottom: 4,
          }}
        >
          {item.location}
        </Text>

        <Text style={{ fontSize: 13, color: "#6B7280", marginBottom: 4 }}>
          {item.type === "pet"
            ? "Pet sitting"
            : item.type === "house"
            ? "House sitting"
            : "Pet & house sitting"}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <MapPin size={16} color="#6B7280" />
          <Text
            style={{ fontSize: 13, color: "#6B7280", marginLeft: 4 }}
          >
            {item.location}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <Calendar size={16} color="#6B7280" />
          <Text
            style={{ fontSize: 13, color: "#6B7280", marginLeft: 4 }}
          >
            {new Date(item.start_date).toLocaleDateString()} -{" "}
            {new Date(item.end_date).toLocaleDateString()}
          </Text>
        </View>

        <Text
          style={{
            fontSize: 14,
            color: "#4B5563",
            marginTop: 8,
          }}
          numberOfLines={3}
        >
          {item.description}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        backgroundColor: "#F9FAFB",
      }}
    >
      <StatusBar style="dark" />
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 12,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            color: "#111827",
          }}
        >
          Listings
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginTop: 4,
          }}
        >
          Browse all available sits in a list view
        </Text>
      </View>

      <FlatList
        data={listings}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingVertical: 16,
          paddingBottom: insets.bottom + 16,
        }}
      />
    </View>
  );
}
