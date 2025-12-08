// app/sitter/(tabs)/account.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import {
  User,
  Mail,
  MapPin,
  PawPrint,
  ChevronDown,
  ArrowRight,
} from "lucide-react-native";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const handleNeedSitter = () => {
    // Navigate to the owner flow (make sure you have app/owner/index.tsx)
    router.push("/owner");
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        backgroundColor: "#F9FAFB",
      }}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {/* Role switcher */}
        <View
          style={{
            marginBottom: 16,
            alignItems: "flex-end",
          }}
        >
          <View style={{ position: "relative", alignItems: "flex-end" }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setRoleMenuOpen((prev) => !prev)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 999,
                backgroundColor: "#EEF2FF",
                gap: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: "#4F46E5",
                }}
              >
                I’m a sitter
              </Text>
              <ChevronDown size={16} color="#4F46E5" />
            </TouchableOpacity>

            {roleMenuOpen && (
              <View
                style={{
                  marginTop: 8,
                  padding: 10,
                  borderRadius: 12,
                  backgroundColor: "#FFFFFF",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleNeedSitter}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 6,
                    paddingHorizontal: 4,
                    gap: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "500",
                      color: "#111827",
                    }}
                  >
                    Need a sitter
                  </Text>
                  <ArrowRight size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Profile card */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            marginBottom: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <User size={32} color="#111827" />
            <View style={{ marginLeft: 12 }}>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "700",
                  color: "#111827",
                }}
              >
                Sitter Name
              </Text>
              <Text style={{ fontSize: 13, color: "#6B7280" }}>
                Trusted pet & house sitter
              </Text>
            </View>
          </View>

          <View style={{ marginTop: 8 }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}
            >
              <Mail size={16} color="#6B7280" />
              <Text
                style={{ fontSize: 13, color: "#6B7280", marginLeft: 6 }}
              >
                sitter@example.com
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}
            >
              <MapPin size={16} color="#6B7280" />
              <Text
                style={{ fontSize: 13, color: "#6B7280", marginLeft: 6 }}
              >
                Cape Town, South Africa
              </Text>
            </View>
          </View>
        </View>

        {/* About card */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            About me
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: "#4B5563",
              lineHeight: 20,
            }}
          >
            I am a reliable sitter who loves animals and enjoys taking care of
            homes while owners are away. Experienced with dogs, cats, and small
            pets.
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <PawPrint size={18} color="#6B7280" />
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginLeft: 8,
              }}
            >
              Experience: 3+ years pet & house sitting
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
