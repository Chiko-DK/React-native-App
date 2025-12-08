// app/owner/create.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, MapPin, Calendar } from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";

import { createListing } from "@/lib/listingSchema";
import KeyboardAvoidingAnimatedView from "../../components/KeyboardAvoidingAnimatedView";

type ListingType = "pet" | "house" | "both";

// Single local owner user for this assignment
const OWNER_ID = 1;

const CreateListing: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const db = useSQLiteContext();

  const [type, setType] = useState<ListingType>("both");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!location || !startDate || !endDate) {
      Alert.alert("Missing information", "Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      await createListing(db, {
        ownerId: OWNER_ID,
        type,
        location: location.trim(),
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        description: description.trim() || undefined,
      });

      Alert.alert("Listing created", "Your listing has been saved.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error("Failed to create listing:", error);
      Alert.alert(
        "Error",
        "Something went wrong while creating the listing. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View
        style={{ flex: 1, backgroundColor: "#F9FAFB", paddingTop: insets.top }}
      >
        <StatusBar style="dark" />

        {/* Header */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingVertical: 16,
            backgroundColor: "#FFFFFF",
            borderBottomWidth: 1,
            borderBottomColor: "#E5E7EB",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginRight: 12 }}
          >
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: "600", color: "#111827" }}>
            Create Listing
          </Text>
        </View>

        {/* Form */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 24 }}>
            {/* Type of Sitting */}
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Type of Sitting *
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[
                  { value: "pet" as ListingType, label: "Pet" },
                  { value: "house" as ListingType, label: "House" },
                  { value: "both" as ListingType, label: "Both" },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setType(option.value)}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      paddingHorizontal: 16,
                      borderRadius: 8,
                      borderWidth: 2,
                      borderColor:
                        type === option.value ? "#6366F1" : "#E5E7EB",
                      backgroundColor:
                        type === option.value ? "#EEF2FF" : "#FFFFFF",
                    }}
                  >
                    <Text
                      style={{
                        textAlign: "center",
                        fontWeight: "600",
                        color: type === option.value ? "#6366F1" : "#6B7280",
                      }}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Location */}
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Location *
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 12,
                }}
              >
                <MapPin size={20} color="#6B7280" />
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  placeholder="e.g. Cape Town CBD"
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 8,
                    fontSize: 16,
                    color: "#111827",
                  }}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Start Date */}
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Start Date *
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 12,
                }}
              >
                <Calendar size={20} color="#6B7280" />
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 8,
                    fontSize: 16,
                    color: "#111827",
                  }}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* End Date */}
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                End Date *
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 12,
                }}
              >
                <Calendar size={20} color="#6B7280" />
                <TextInput
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 8,
                    fontSize: 16,
                    color: "#111827",
                  }}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Description */}
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Add any additional details or requirements..."
                multiline
                numberOfLines={4}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  padding: 12,
                  fontSize: 16,
                  color: "#111827",
                  textAlignVertical: "top",
                }}
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleCreate}
              disabled={saving}
              style={{
                backgroundColor: saving ? "#A5B4FC" : "#6366F1",
                paddingVertical: 16,
                borderRadius: 8,
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Text
                style={{ fontSize: 16, fontWeight: "600", color: "#FFFFFF" }}
              >
                {saving ? "Creating..." : "Create Listing"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
};

export default CreateListing;
