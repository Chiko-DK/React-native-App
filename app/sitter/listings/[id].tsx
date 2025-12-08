import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MapPin, Calendar, Home, Dog, ArrowLeft } from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";

import type { Listing, ListingType } from "@/lib/listingSchema";

type ListingWithOwner = Listing & {
  owner_name?: string | null;
};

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
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [listing, setListing] = useState<ListingWithOwner | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [sitterId, setSitterId] = useState<number | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const listingId = Number(id);
        if (!listingId || Number.isNaN(listingId)) {
          setListing(null);
          setLoaded(true);
          return;
        }

        // 1) Load listing + owner name
        const row = await db.getFirstAsync<ListingWithOwner>(
          `
          SELECT 
            l.*,
            u.name AS owner_name
          FROM listings l
          LEFT JOIN users u ON u.id = l.owner_id
          WHERE l.id = ?
          `,
          listingId
        );
        setListing(row ?? null);

        // 2) Load sitter user (single local sitter)
        const sitterRow = await db.getFirstAsync<{ id: number }>(
          "SELECT id FROM users WHERE role = 'sitter' LIMIT 1"
        );
        const resolvedSitterId = sitterRow?.id ?? null;
        setSitterId(resolvedSitterId);

        // 3) Check if this listing is already saved by this sitter
        if (resolvedSitterId && row) {
          const interestRow = await db.getFirstAsync<{ id: number }>(
            "SELECT id FROM interests WHERE listing_id = ? AND sitter_id = ? LIMIT 1",
            listingId,
            resolvedSitterId
          );
          setIsSaved(!!interestRow);
        }
      } catch (err) {
        console.error("Failed to load listing or interest state:", err);
        setListing(null);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, [db, id]);

  const handleToggleSave = async () => {
    if (!listing || !sitterId || saving) return;

    try {
      setSaving(true);

      if (!isSaved) {
        // Save (insert interest)
        await db.runAsync(
          `
          INSERT OR IGNORE INTO interests (listing_id, sitter_id, status, created_at)
          VALUES (?, ?, 'saved', datetime('now'))
          `,
          listing.id,
          sitterId
        );
        setIsSaved(true);
      } else {
        // Unsave (remove interest)
        await db.runAsync(
          `
          DELETE FROM interests 
          WHERE listing_id = ? AND sitter_id = ?
          `,
          listing.id,
          sitterId
        );
        setIsSaved(false);
      }
    } catch (err) {
      console.error("Failed to toggle saved state for listing:", err);
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (!loaded) {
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
        <ActivityIndicator />
        <Text
          style={{
            marginTop: 8,
            fontSize: 14,
            color: "#6B7280",
          }}
        >
          Loading listing…
        </Text>
      </View>
    );
  }

  // Not found state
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
        <StatusBar style="dark" />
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

  const ownerName = listing.owner_name ?? "Homeowner";
  const createdAt = listing.created_at;
  const updatedAt = listing.updated_at;

  const buttonBg = isSaved ? "#D1FAE5" : "#6366F1";
  const buttonBorderColor = isSaved ? "#34D399" : "transparent";
  const buttonTextColor = isSaved ? "#065F46" : "#FFFFFF";
  const buttonLabel = saving
    ? "Updating..."
    : isSaved
    ? "Remove from saved"
    : "Save this listing";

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
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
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
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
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

        {/* Meta: owner + timestamps */}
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
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 4,
            }}
          >
            Posted by:{" "}
            <Text style={{ color: "#111827", fontWeight: "600" }}>
              {ownerName}
            </Text>
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              marginBottom: 2,
            }}
          >
            Created at:{" "}
            <Text style={{ color: "#111827" }}>
              {createdAt ?? "Unknown"}
            </Text>
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
            }}
          >
            Last updated:{" "}
            <Text style={{ color: "#111827" }}>
              {updatedAt ?? "Unknown"}
            </Text>
          </Text>
        </View>

        {/* Extra details */}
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
          <Text
            style={{
              fontSize: 14,
              color: "#4B5563",
              lineHeight: 20,
            }}
          >
            • Feed and care for pets as instructed{"\n"}
            • Keep the home tidy and secure{"\n"}
            • Water plants and collect mail as needed
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
