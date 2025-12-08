// app/list.tsx
import React from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { MapPin, Calendar } from "lucide-react-native";
import { useRouter } from "expo-router";
import type { Listing } from "./index"; // reuse the type

const MOCK_LISTINGS: Listing[] = [
  // You can keep this exactly the same as in index.tsx,
  // or import from a shared file later.
  {
    id: 1,
    type: "pet",
    location: "Downtown Seattle",
    start_date: "2025-12-15",
    end_date: "2025-12-22",
    description:
      "Need someone to watch my golden retriever Max while I'm on vacation. He's very friendly and loves walks in the park!",
  },
  {
    id: 2,
    type: "house",
    location: "Brooklyn, NY",
    start_date: "2026-01-10",
    end_date: "2026-01-24",
    description:
      "Going on a 2-week trip. Need someone to water plants, collect mail, and keep the house lived-in.",
  },
  {
    id: 3,
    type: "both",
    location: "Austin, TX",
    start_date: "2025-12-20",
    end_date: "2025-12-28",
    description:
      "Looking for someone to watch our home and take care of our 2 cats during the holidays. They're independent but love attention.",
  },
  {
    id: 4,
    type: "pet",
    location: "San Francisco",
    start_date: "2026-01-05",
    end_date: "2026-01-12",
    description:
      "Need a dog lover to watch Luna, my energetic husky. She needs daily runs and lots of playtime!",
  },
  {
    id: 5,
    type: "house",
    location: "Portland, OR",
    start_date: "2025-12-18",
    end_date: "2025-12-30",
    description:
      "Modern apartment needs watching over the holidays. Simple duties: water plants and check mail.",
  },
  {
    id: 6,
    type: "both",
    location: "Miami, FL",
    start_date: "2026-02-01",
    end_date: "2026-02-14",
    description:
      "Beach house sitting opportunity! Care for our friendly labrador Buddy and enjoy ocean views.",
  },
  {
    id: 7,
    type: "pet",
    location: "Denver, CO",
    start_date: "2025-12-25",
    end_date: "2026-01-02",
    description:
      "Two playful cats need love and care over New Year's. Very low maintenance, just feeding and cuddles.",
  },
  {
    id: 8,
    type: "both",
    location: "Los Angeles",
    start_date: "2026-01-15",
    end_date: "2026-01-30",
    description:
      "Need reliable sitter for our home and rescue dog Charlie. He's shy but sweet once he warms up to you.",
  },
];

export default function ListingListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const renderItem = ({ item }: { item: Listing }) => (
    <TouchableOpacity
      onPress={() => router.push({
        pathname: "/sitter/listings/[id]",
        params: { id: item.id }
      })}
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

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
            <MapPin size={16} color="#6B7280" />
            <Text style={{ fontSize: 13, color: "#6B7280", marginLeft: 4 }}>
            {item.location}
            </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
            <Calendar size={16} color="#6B7280" />
            <Text style={{ fontSize: 13, color: "#6B7280", marginLeft: 4 }}>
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
        data={MOCK_LISTINGS}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: insets.bottom + 16 }}
      />
    </View>
  );
}
