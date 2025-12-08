// app/index.tsx
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { RotateCcw, X, Heart, Bookmark } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import SwipeCard from "@/components/SwipeCard";

type ListingCategory = "pet" | "house" | "both";

export type Listing = {
  id: number;
  type: ListingCategory;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
};

type FilterType = "all" | ListingCategory;

// Hardcoded mock data (same as before)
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

export default function SitterHome() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [filter, setFilter] = useState<FilterType>("all");
  const [savedListingIds, setSavedListingIds] = useState<number[]>([]);
  const [showSaved, setShowSaved] = useState<boolean>(false);

  const filteredListings = useMemo<Listing[]>(() => {
    return MOCK_LISTINGS.filter((listing) => {
      if (filter === "all") return true;
      if (filter === "pet") {
        return listing.type === "pet" || listing.type === "both";
      }
      if (filter === "house") {
        return listing.type === "house" || listing.type === "both";
      }
      if (filter === "both") {
        return listing.type === "both";
      }
      return true;
    });
  }, [filter]);

  const handleSwipeLeft = (listingId?: number) => {
    if (listingId == null) return;
    console.log("Passed on listing:", listingId);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSwipeRight = (listingId?: number) => {
    if (listingId == null) return;
    console.log("Saved listing:", listingId);

    setSavedListingIds((prev) =>
      prev.includes(listingId) ? prev : [...prev, listingId],
    );

    setCurrentIndex((prev) => prev + 1);
  };

  const handleReset = () => {
    setCurrentIndex(0);
  };

  const visibleListings = filteredListings.slice(
    currentIndex,
    currentIndex + 3,
  );
  const hasMoreListings = currentIndex < filteredListings.length;

  const currentListingId = filteredListings[currentIndex]?.id;
  const isCurrentSaved =
    currentListingId != null && savedListingIds.includes(currentListingId);

  const savedListings = MOCK_LISTINGS.filter((l) =>
    savedListingIds.includes(l.id),
  );

  const renderSavedItem = ({ item }: { item: Listing }) => (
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
        <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 4 }}>
          {item.type.toUpperCase()}
        </Text>
        <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 4 }}>
          {new Date(item.start_date).toLocaleDateString()} -{" "}
          {new Date(item.end_date).toLocaleDateString()}
        </Text>
        <Text style={{ fontSize: 14, color: "#4B5563" }} numberOfLines={3}>
          {item.description}
        </Text>
      </View>
    </TouchableOpacity>
  );


  let mainContent: React.ReactNode;

  if (showSaved) {
    // Saved listings list view
    mainContent = (
      <View style={{ flex: 1, paddingBottom: insets.bottom + 16 }}>
        {savedListings.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 40,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              No saved listings yet
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                textAlign: "center",
              }}
            >
              Swipe right on a listing to save it.
            </Text>
          </View>
        ) : (
          <FlatList
            data={savedListings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderSavedItem}
            contentContainerStyle={{ paddingVertical: 16 }}
          />
        )}
      </View>
    );
  } else if (!hasMoreListings) {
    // No more listings view
    mainContent = (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Text
          style={{
            fontSize: 32,
            marginBottom: 16,
          }}
        >
          🎉
        </Text>
        <Text
          style={{
            fontSize: 20,
            fontWeight: "600",
            color: "#111827",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          You've seen all listings!
        </Text>
        <Text
          style={{
            fontSize: 16,
            color: "#6B7280",
            marginBottom: 32,
            textAlign: "center",
          }}
        >
          Check back later for new opportunities
        </Text>
        <TouchableOpacity
          onPress={handleReset}
          style={{
            backgroundColor: "#6366F1",
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 24,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <RotateCcw size={20} color="#FFFFFF" />
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            Start Over
          </Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    // Swipe card stack
    mainContent = (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: insets.bottom + 100,
        }}
      >
        {visibleListings
          .slice()
          .reverse()
          .map((listing, index) => (
            <SwipeCard
              key={listing.id}
              listing={listing}
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
              isTop={index === visibleListings.length - 1}
            />
          ))}
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View
        style={{ flex: 1, backgroundColor: "#F9FAFB", paddingTop: insets.top }}
      >
        <StatusBar style="dark" />

        {/* HEADER */}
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
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <TouchableOpacity
              onPress={() => setShowSaved((prev) => !prev)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 999,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#EEF2FF",
              }}
            >
              <Bookmark size={16} color="#4F46E5" />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: "#4F46E5",
                }}
              >
                {showSaved ? "Back to swipe" : "Saved"}
              </Text>
            </TouchableOpacity>

            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {showSaved ? "Saved listings" : "Swipe listings"}
            </Text>

            {/* Placeholder to balance layout */}
            <View style={{ width: 80 }} />
          </View>

          {!showSaved && (
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[
                { value: "all" as FilterType, label: "All" },
                { value: "pet" as FilterType, label: "Pet" },
                { value: "house" as FilterType, label: "House" },
                { value: "both" as FilterType, label: "Both" },
              ].map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    setFilter(option.value);
                    setCurrentIndex(0);
                  }}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    backgroundColor:
                      filter === option.value ? "#6366F1" : "#F3F4F6",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      color: filter === option.value ? "#FFFFFF" : "#6B7280",
                    }}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {mainContent}

        {/* Bottom buttons only in swipe mode */}
        {!showSaved && hasMoreListings && (
          <View
            style={{
              position: "absolute",
              bottom: insets.bottom + 20,
              left: 0,
              right: 0,
              flexDirection: "row",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <TouchableOpacity
              onPress={() =>
                handleSwipeLeft(filteredListings[currentIndex]?.id)
              }
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: "#FFFFFF",
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                borderWidth: 2,
                borderColor: "#E5E7EB",
              }}
            >
              <X size={32} color="#EF4444" strokeWidth={3} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                handleSwipeRight(filteredListings[currentIndex]?.id)
              }
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: "#FFFFFF",
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                borderWidth: 2,
                borderColor: "#E5E7EB",
              }}
            >
              <Heart
                size={32}
                color={isCurrentSaved ? "#F97316" : "#10B981"}
                strokeWidth={3}
                fill={isCurrentSaved ? "#F97316" : "none"}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}
