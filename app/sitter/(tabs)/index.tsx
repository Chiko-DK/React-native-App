// app/sitter/(tabs)/index.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { RotateCcw, X, Heart, Bookmark } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSQLiteContext } from "expo-sqlite";

import SwipeCard from "@/components/SwipeCard";
import {
  getBrowseListings,
  type Listing as DbListing,
} from "@/lib/listingSchema";
import {
  getSavedListingsForSitter,
  toggleInterest,
} from "@/lib/interestSchema";

type ListingCategory = "pet" | "house" | "both";
export type Listing = DbListing;

type FilterType = "all" | ListingCategory;

// Single local sitter user
const SITTER_ID = 1;

export default function SitterHome() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();

  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [savedListings, setSavedListings] = useState<Listing[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [filter, setFilter] = useState<FilterType>("all");
  const [showSaved, setShowSaved] = useState<boolean>(false);

  // Load all listings + saved ones from DB
  useEffect(() => {
    const loadData = async () => {
      try {
        const listingsFromDb = await getBrowseListings(db);
        setAllListings(listingsFromDb);

        const savedFromDb = await getSavedListingsForSitter(db, SITTER_ID);
        setSavedListings(savedFromDb as Listing[]);

        setCurrentIndex(0);
      } catch (err) {
        console.error("Failed to load listings:", err);
      }
    };

    loadData();
  }, [db]);

  // Saved IDs derived from savedListings state
  const savedListingIds = useMemo(
    () => savedListings.map((l) => l.id),
    [savedListings]
  );

  const filteredListings = useMemo<Listing[]>(() => {
    return allListings.filter((listing) => {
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
  }, [allListings, filter]);

  const refreshSavedFromDb = async () => {
    try {
      const savedFromDb = await getSavedListingsForSitter(db, SITTER_ID);
      setSavedListings(savedFromDb as Listing[]);
    } catch (err) {
      console.error("Failed to refresh saved listings:", err);
    }
  };

  const handleSwipeLeft = (listingId?: number) => {
    if (listingId == null) return;
    console.log("Passed on listing:", listingId);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleSwipeRight = async (listingId?: number) => {
    if (listingId == null) return;

    try {
      console.log("Saved listing:", listingId);

      // Toggle interest in DB (add if not present, remove if already saved)
      await toggleInterest(db, listingId, SITTER_ID);
      await refreshSavedFromDb();

      setCurrentIndex((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to toggle interest:", err);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
  };

  const visibleListings = filteredListings.slice(
    currentIndex,
    currentIndex + 3
  );
  const hasMoreListings = currentIndex < filteredListings.length;

  const currentListingId = filteredListings[currentIndex]?.id;
  const isCurrentSaved =
    currentListingId != null && savedListingIds.includes(currentListingId);

  const renderSavedItem = ({ item }: { item: Listing }) => (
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
