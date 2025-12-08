// app/listing/[id].tsx
import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MapPin, Calendar, Home, Dog, ArrowLeft } from "lucide-react-native";

type ListingType = "pet" | "house" | "both";

type Listing = {
  id: number;
  type: ListingType;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
};

// 🔁 Same mock data as other screens for now
const MOCK_LISTINGS: Listing[] = [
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

function getTypeLabel(type: ListingType) {
  if (type === "pet") return "Pet sitting";
  if (type === "house") return "House sitting";
  return "Pet & house sitting";
}

function getTypeIcon(type: ListingType) {
  if (type === "pet") return <Dog size={18} color="#6366F1" />;
  if (type === "house") return <Home size={18} color="#10B981" />;
  return <Home size={18} color="#F59E0B" />;
}

export default function ListingDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const listingId = Number(id);
  const listing = MOCK_LISTINGS.find((l) => l.id === listingId);

  if (!listing) {
    return (
      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#111827",
            marginBottom: 12,
          }}
        >
          Listing not found
        </Text>
        <Text style={{ fontSize: 14, color: "#6B7280" }}>
          The listing you are looking for does not exist.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        backgroundColor: "#F9FAFB",
      }}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 12,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          onPress={() => router.back()}
          style={{
            paddingVertical: 6,
            paddingRight: 16,
          }}
        >
          <ArrowLeft size={22} color="#111827" />
        </Text>

        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#111827",
          }}
        >
          Listing details
        </Text>

        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
        >
          {/* Type pill */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              alignSelf: "flex-start",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: "#EEF2FF",
              marginBottom: 12,
              gap: 6,
            }}
          >
            {getTypeIcon(listing.type)}
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: "#4F46E5",
              }}
            >
              {getTypeLabel(listing.type)}
            </Text>
          </View>

          {/* Location */}
          <View
            style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}
          >
            <MapPin size={20} color="#6B7280" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#111827",
                marginLeft: 8,
              }}
            >
              {listing.location}
            </Text>
          </View>

          {/* Dates */}
          <View
            style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}
          >
            <Calendar size={18} color="#6B7280" />
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginLeft: 8,
              }}
            >
              {new Date(listing.start_date).toLocaleDateString()} –{" "}
              {new Date(listing.end_date).toLocaleDateString()}
            </Text>
          </View>

          {/* Description */}
          <Text
            style={{
              fontSize: 15,
              color: "#374151",
              lineHeight: 22,
            }}
          >
            {listing.description}
          </Text>
        </View>

        {/* Placeholder for extra details you might add later */}
        <View
          style={{
            marginTop: 16,
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 4,
            }}
          >
            Responsibilities
          </Text>
          <Text style={{ fontSize: 14, color: "#4B5563", lineHeight: 20 }}>
            • Feed and care for pets as instructed{"\n"}
            • Keep the home tidy and secure{"\n"}
            • Water plants and collect mail as needed
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
