// app/sitter/(tabs)/account.tsx
import React, { useEffect, useState } from "react";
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
  Star,
  LogOut,
} from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";

type DbUser = {
  id: number;
  name: string;
  role: "owner" | "sitter";
};

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [user, setUser] = useState<DbUser | null>(null);

  // Load the sitter user from the DB (role = 'sitter')
  useEffect(() => {
    const loadUser = async () => {
      try {
        const row = await db.getFirstAsync<DbUser>(
          "SELECT id, name, role FROM users WHERE role = 'sitter' LIMIT 1"
        );
        if (row) {
          setUser(row);
        }
      } catch (err) {
        console.error("Failed to load sitter user for account screen:", err);
      }
    };

    loadUser();
  }, [db]);

  const handleNeedSitter = () => {
    // Just navigate to owner flow; sitter stays sitter in the DB
    setRoleMenuOpen(false);
    router.push("/owner");
  };

  const handleLogout = () => {
    // For this assignment, "logout" just sends user back to the welcome page
    router.push("/");
  };

  const displayName = user?.name ?? "Sitter Name";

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
                {displayName}
              </Text>
              <Text style={{ fontSize: 13, color: "#6B7280" }}>
                Trusted pet & house sitter
              </Text>
            </View>
          </View>

          {/* Reviews / rating */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 8,
              gap: 6,
            }}
          >
            {/* Static 4.8 / 5.0 for now */}
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={16}
                color={index < 4 ? "#F59E0B" : "#D1D5DB"}
                fill={index < 4 ? "#F59E0B" : "none"}
              />
            ))}
            <Text
              style={{
                fontSize: 13,
                color: "#6B7280",
                marginLeft: 4,
              }}
            >
              4.8 · 23 reviews
            </Text>
          </View>

          <View style={{ marginTop: 12 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Mail size={16} color="#6B7280" />
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B7280",
                  marginLeft: 6,
                }}
              >
                sitter@example.com
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <MapPin size={16} color="#6B7280" />
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B7280",
                  marginLeft: 6,
                }}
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
            marginBottom: 20,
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

        {/* Logout button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogout}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            borderRadius: 999,
            backgroundColor: "#FEE2E2",
            borderWidth: 1,
            borderColor: "#FCA5A5",
          }}
        >
          <LogOut size={18} color="#B91C1C" />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 14,
              fontWeight: "600",
              color: "#B91C1C",
            }}
          >
            Log out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
