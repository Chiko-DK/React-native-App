// app/owner/(tabs)/index.tsx
import React, { JSX, useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Plus, MapPin, Calendar, Home, Dog } from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";

import {
  getOwnerListings,
  type Listing,
  type ListingType,
} from "@/lib/listingSchema";

const OWNER_ID = 1;

const getTypeLabel = (type: ListingType): string => {
  switch (type) {
    case "pet":
      return "Pet Sitting";
    case "house":
      return "House Sitting";
    default:
      return "Pet & House Sitting";
  }
};

const getTypeIcon = (type: ListingType): JSX.Element => {
  switch (type) {
    case "pet":
      return <Dog size={16} color="#6366F1" />;
    case "house":
      return <Home size={16} color="#10B981" />;
    default:
      return <Home size={16} color="#F59E0B" />;
  }
};

const getTypeColor = (type: ListingType): string => {
  switch (type) {
    case "pet":
      return "#EEF2FF";
    case "house":
      return "#F0FDF4";
    default:
      return "#FEF3C7";
  }
};

export default function OwnerHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const db = useSQLiteContext();

  const [listings, setListings] = useState<Listing[]>([]);

  // 🔁 Fetch whenever this screen gains focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadListings = async () => {
        try {
          const rows = await getOwnerListings(db, OWNER_ID);
          if (isActive) {
            setListings(rows);
          }
        } catch (err) {
          console.error("Failed to load owner listings:", err);
        }
      };

      loadListings();

      return () => {
        isActive = false;
      };
    }, [db])
  );

  const openListing = (id: number) => {
    router.push({
      pathname: "/owner/listings/[id]",
      params: { id: String(id) },
    });
  };

  const createListing = () => {
    router.push("/owner/create");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Listings</Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {listings.length === 0 ? (
          <View style={styles.emptyState}>
            <Home size={64} color="#D1D5DB" strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No listings yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your first listing to find a sitter
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {listings.map((listing) => (
              <TouchableOpacity
                key={listing.id}
                onPress={() => openListing(listing.id)}
                style={styles.card}
              >
                {/* Type tag */}
                <View style={styles.typeRow}>
                  <View
                    style={[
                      styles.typePill,
                      { backgroundColor: getTypeColor(listing.type) },
                    ]}
                  >
                    {getTypeIcon(listing.type)}
                    <Text style={styles.typeText}>
                      {getTypeLabel(listing.type)}
                    </Text>
                  </View>
                </View>

                {/* Location */}
                <View style={styles.infoRow}>
                  <MapPin size={16} color="#6B7280" />
                  <Text style={styles.locationText}>{listing.location}</Text>
                </View>

                {/* Dates */}
                <View style={styles.infoRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.dateText}>
                    {new Date(listing.start_date).toLocaleDateString()} –{" "}
                    {new Date(listing.end_date).toLocaleDateString()}
                  </Text>
                </View>

                {/* Description */}
                {listing.description && (
                  <Text style={styles.description} numberOfLines={2}>
                    {listing.description}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Button */}
      <View style={[styles.fabContainer, { bottom: insets.bottom + 20 }]}>
        <TouchableOpacity onPress={createListing} style={styles.fab}>
          <Plus size={32} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  typeRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  typePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#374151",
    marginLeft: 6,
    fontWeight: "500",
  },
  dateText: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 6,
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginTop: 4,
  },
  fabContainer: {
    position: "absolute",
    right: 20,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
