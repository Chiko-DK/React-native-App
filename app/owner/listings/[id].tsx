// app/owner/listings/[id].tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  MapPin,
  Calendar,
  Home,
  Dog,
  ArrowLeft,
  Edit3,
  Trash2,
  Save,
  X,
} from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";

import {
  type Listing,
  type ListingType,
  updateListing,
  deleteListing,
} from "@/lib/listingSchema";

const getTypeLabel = (type: ListingType) => {
  if (type === "pet") return "Pet Sitting";
  if (type === "house") return "House Sitting";
  return "Pet & House Sitting";
};

const getTypeIcon = (type: ListingType) => {
  if (type === "pet") return <Dog size={18} color="#6366F1" />;
  if (type === "house") return <Home size={18} color="#10B981" />;
  return <Home size={18} color="#F59E0B" />;
};

export default function OwnerListingDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  // Local editable fields
  const [type, setType] = useState<ListingType>("both");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");

  const listingId = Number(id);

  const loadListing = async () => {
    try {
      if (!listingId || Number.isNaN(listingId)) {
        setListing(null);
        setLoaded(true);
        return;
      }

      const row = await db.getFirstAsync<Listing>(
        "SELECT * FROM listings WHERE id = ?",
        listingId
      );
      setListing(row ?? null);

      if (row) {
        setType(row.type);
        setLocation(row.location);
        setStartDate(row.start_date);
        setEndDate(row.end_date);
        setDescription(row.description ?? "");
      }
    } catch (err) {
      console.error("Failed to load listing:", err);
      setListing(null);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    loadListing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, id]);

  const handleSave = async () => {
    if (!listing) return;

    if (!location || !startDate || !endDate) {
      Alert.alert("Missing information", "Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);
      await updateListing(db, listing.id, {
        type,
        location: location.trim(),
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        description: description.trim(),
      });

      await loadListing(); // refresh to get updated_at
      setEditMode(false);
      Alert.alert("Listing updated", "Your changes have been saved.");
    } catch (err) {
      console.error("Failed to update listing:", err);
      Alert.alert(
        "Error",
        "Something went wrong while updating the listing. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!listing) return;
    Alert.alert(
      "Delete listing",
      "Are you sure you want to delete this listing? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: handleDelete,
        },
      ]
    );
  };

  const handleDelete = async () => {
    if (!listing) return;
    try {
      await deleteListing(db, listing.id);
      Alert.alert("Listing deleted", "Your listing has been removed.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (err) {
      console.error("Failed to delete listing:", err);
      Alert.alert(
        "Error",
        "Something went wrong while deleting the listing. Please try again."
      );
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

  // Not found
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

  const createdAt = listing.created_at;
  const updatedAt = listing.updated_at;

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
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ paddingVertical: 6, paddingRight: 16 }}
        >
          <ArrowLeft size={22} color="#111827" />
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#111827",
          }}
        >
          My listing
        </Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {editMode ? (
            <>
              <TouchableOpacity onPress={handleSave} disabled={saving}>
                <Save size={20} color={saving ? "#9CA3AF" : "#16A34A"} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  // Reset form to DB values
                  setType(listing.type);
                  setLocation(listing.location);
                  setStartDate(listing.start_date);
                  setEndDate(listing.end_date);
                  setDescription(listing.description ?? "");
                  setEditMode(false);
                }}
              >
                <X size={20} color="#EF4444" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity onPress={() => setEditMode(true)}>
              <Edit3 size={20} color="#4B5563" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Card */}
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
            {getTypeIcon(editMode ? type : listing.type)}
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: "#4F46E5",
              }}
            >
              {getTypeLabel(editMode ? type : listing.type)}
            </Text>
          </View>

          {/* Edit type toggle in edit mode */}
          {editMode && (
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
              {(["pet", "house", "both"] as ListingType[]).map((value) => (
                <TouchableOpacity
                  key={value}
                  onPress={() => setType(value)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor:
                      type === value ? "#6366F1" : "#E5E7EB",
                    backgroundColor:
                      type === value ? "#EEF2FF" : "#FFFFFF",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      fontSize: 13,
                      fontWeight: "600",
                      color:
                        type === value ? "#4F46E5" : "#6B7280",
                    }}
                  >
                    {getTypeLabel(value)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Location */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <MapPin size={20} color="#6B7280" />
            {editMode ? (
              <TextInput
                value={location}
                onChangeText={setLocation}
                style={{
                  flex: 1,
                  marginLeft: 8,
                  fontSize: 16,
                  color: "#111827",
                  paddingVertical: 4,
                }}
                placeholder="Location"
                placeholderTextColor="#9CA3AF"
              />
            ) : (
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
            )}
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
            {editMode ? (
              <View
                style={{
                  flex: 1,
                  marginLeft: 8,
                  flexDirection: "row",
                  gap: 8,
                }}
              >
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="Start (YYYY-MM-DD)"
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#111827",
                    paddingVertical: 4,
                  }}
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={{ color: "#9CA3AF" }}>–</Text>
                <TextInput
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="End (YYYY-MM-DD)"
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#111827",
                    paddingVertical: 4,
                  }}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            ) : (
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
            )}
          </View>

          {/* Description */}
          {editMode ? (
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#E5E7EB",
                padding: 10,
                fontSize: 15,
                color: "#111827",
                textAlignVertical: "top",
              }}
              placeholder="Describe what you need the sitter to do..."
              placeholderTextColor="#9CA3AF"
            />
          ) : (
            <Text
              style={{
                fontSize: 15,
                color: "#374151",
                lineHeight: 22,
              }}
            >
              {listing.description}
            </Text>
          )}
        </View>

        {/* Meta info: created/updated + delete button */}
        <View
          style={{
            marginTop: 16,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              marginBottom: 4,
            }}
          >
            Created at: <Text style={{ color: "#111827" }}>{createdAt}</Text>
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              marginBottom: 12,
            }}
          >
            Last updated:{" "}
            <Text style={{ color: "#111827" }}>{updatedAt}</Text>
          </Text>

          <TouchableOpacity
            onPress={confirmDelete}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor: "#FEE2E2",
              borderWidth: 1,
              borderColor: "#FCA5A5",
              marginTop: 4,
            }}
          >
            <Trash2 size={18} color="#B91C1C" />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 14,
                fontWeight: "600",
                color: "#B91C1C",
              }}
            >
              Delete listing
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
