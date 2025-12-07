import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Users, Home } from "lucide-react-native";
import { Image } from "expo-image";

type Role = "need_sitter" | "am_sitter";

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectRole = (role: Role) => {
    if (role === "need_sitter") {
      router.push("/owner");
    } else {
      router.push("/sitter");
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
        },
      ]}
    >
      <StatusBar style="dark" />

      <Image
        source={require("../assets/images/welcome.png")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={100}
        pointerEvents="none"
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <Home size={64} color="#6366F1" strokeWidth={1.5} />
          <Text style={styles.title}>Welcome to Sitboard</Text>
          <Text style={styles.subtitle}>
            A simple board for pet and house sitting
          </Text>
        </View>

        <View style={styles.cardsWrapper}>
          <TouchableOpacity
            onPress={() => selectRole("need_sitter")}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, styles.iconCirclePrimary]}>
                <Users size={24} color="#6366F1" />
              </View>
              <Text style={styles.cardTitle}>I need a sitter</Text>
            </View>
            <Text style={styles.cardText}>
              Create and manage listings for pet sitting or house sitting and
              connect with available sitters.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => selectRole("am_sitter")}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, styles.iconCircleSecondary]}>
                <Home size={24} color="#10B981" />
              </View>
              <Text style={styles.cardTitle}>I am a sitter</Text>
            </View>
            <Text style={styles.cardText}>
              Browse available listings, view details, and save opportunities
              you’re interested in.
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 48,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#111827",
    marginTop: 16,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginTop: 8,
    textAlign: "center",
  },
  cardsWrapper: {
    gap: 16,
  },
  card: {
  backgroundColor: "rgba(255,255,255,0.65)",
  borderRadius: 20,
  padding: 24,
  borderWidth: 1.5,
  borderColor: "rgba(255,255,255,0.4)",
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 10,
},

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCirclePrimary: {
    backgroundColor: "#EEF2FF",
  },
  iconCircleSecondary: {
    backgroundColor: "#F0FDF4",
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 12,
  },
  cardText: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
});
