import React from "react";
import { View, Text, Dimensions } from "react-native";
import { MapPin, Calendar, Home, Dog } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
  withTiming,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";

import type { Listing, ListingType } from "@/lib/listingSchema";

const { width: screenWidth } = Dimensions.get("window");
const SWIPE_THRESHOLD = screenWidth * 0.3;

type SwipeCardProps = {
  listing: Listing;
  onSwipeLeft: (listingId?: number) => void;
  onSwipeRight: (listingId?: number) => void;
  isTop: boolean;
};

export default function SwipeCard({
  listing,
  onSwipeLeft,
  onSwipeRight,
  isTop,
}: SwipeCardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onBegin(() => {})
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(translateX.value) > SWIPE_THRESHOLD) {
        const direction = translateX.value > 0 ? 1 : -1;

        translateX.value = withTiming(
          direction * screenWidth * 1.5,
          { duration: 300 },
          () => {
            if (direction > 0) {
              runOnJS(onSwipeRight)(listing.id);
            } else {
              runOnJS(onSwipeLeft)(listing.id);
            }
          }
        );

        translateY.value = withTiming(event.velocityY * 0.1);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  // CARD ANIMATION
  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-screenWidth / 2, 0, screenWidth / 2],
      [-30, 0, 30]
    );

    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [1, 0.5]
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
      opacity: isTop ? 1 : opacity,
    };
  });

  const likeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1]),
  }));

  const nopeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0]),
  }));

  const getTypeLabel = (type: ListingType): string => {
    if (type === "pet") return "Pet Sitting";
    if (type === "house") return "House Sitting";
    return "Pet & House Sitting";
  };

  const getTypeIcon = (type: ListingType) => {
    if (type === "pet") return <Dog size={20} color="#6366F1" />;
    if (type === "house") return <Home size={20} color="#10B981" />;
    return <Home size={20} color="#F59E0B" />;
  };

  const getTypeColor = (type: ListingType): string => {
    if (type === "pet") return "#EEF2FF";
    if (type === "house") return "#F0FDF4";
    return "#FEF3C7";
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          {
            position: "absolute",
            width: screenWidth - 40,
            height: 500,
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 24,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          },
          animatedStyle,
        ]}
      >
        {/* LIKE Badge */}
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 40,
              right: 40,
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 8,
              borderWidth: 4,
              borderColor: "#10B981",
              transform: [{ rotate: "20deg" }],
              zIndex: 10,
            },
            likeStyle,
          ]}
        >
          <Text style={{ fontSize: 32, fontWeight: "800", color: "#10B981" }}>
            LIKE
          </Text>
        </Animated.View>

        {/* NOPE Badge */}
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 40,
              left: 40,
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 8,
              borderWidth: 4,
              borderColor: "#EF4444",
              transform: [{ rotate: "-20deg" }],
              zIndex: 10,
            },
            nopeStyle,
          ]}
        >
          <Text style={{ fontSize: 32, fontWeight: "800", color: "#EF4444" }}>
            NOPE
          </Text>
        </Animated.View>

        {/* Card Content */}
        <View style={{ flex: 1, justifyContent: "space-between" }}>
          <View>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
                backgroundColor: getTypeColor(listing.type),
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                alignSelf: "flex-start",
              }}
            >
              {getTypeIcon(listing.type)}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: "#374151",
                }}
              >
                {getTypeLabel(listing.type)}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 20,
              }}
            >
              <MapPin size={24} color="#6B7280" />
              <Text
                style={{
                  fontSize: 24,
                  color: "#111827",
                  marginLeft: 8,
                  fontWeight: "600",
                }}
              >
                {listing.location}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 16,
              }}
            >
              <Calendar size={20} color="#6B7280" />
              <Text
                style={{
                  fontSize: 16,
                  color: "#6B7280",
                  marginLeft: 8,
                }}
              >
                {new Date(listing.start_date).toLocaleDateString()} -{" "}
                {new Date(listing.end_date).toLocaleDateString()}
              </Text>
            </View>

            {listing.description && (
              <Text
                style={{
                  fontSize: 16,
                  color: "#374151",
                  lineHeight: 24,
                  marginTop: 24,
                }}
              >
                {listing.description}
              </Text>
            )}
          </View>

          <View
            style={{
              paddingTop: 20,
              borderTopWidth: 1,
              borderTopColor: "#E5E7EB",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: "#9CA3AF",
                textAlign: "center",
              }}
            >
              Swipe left to pass • Swipe right to save
            </Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
