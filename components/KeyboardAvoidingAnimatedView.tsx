import React, {
  useRef,
  useEffect,
  forwardRef,
  ReactNode,
} from "react";
import {
  Platform,
  Keyboard,
  KeyboardAvoidingView,
  KeyboardEvent,
  LayoutChangeEvent,
  LayoutRectangle,
  KeyboardAvoidingViewProps,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type KeyboardAvoidingAnimatedViewProps = KeyboardAvoidingViewProps & {
  children?: ReactNode;
};

const KeyboardAvoidingAnimatedView = forwardRef<
  Animated.View,
  KeyboardAvoidingAnimatedViewProps
>((props, ref) => {
  const {
    children,
    behavior = Platform.OS === "ios" ? "padding" : "height",
    keyboardVerticalOffset = 0,
    style,
    contentContainerStyle,
    enabled = true,
    onLayout,
    ...leftoverProps
  } = props;

  // Layout of the animated view
  const layoutRef = useRef<LayoutRectangle | null>(null);
  // Original height before keyboard appears
  const initialHeightRef = useRef<number>(0);
  // Shared value for bottom offset / padding
  const bottomHeight = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;

    const onKeyboardShow = (event: KeyboardEvent) => {
      const { duration, endCoordinates } = event;
      const layout = layoutRef.current;
      if (!layout) return;

      const keyboardY = endCoordinates.screenY - keyboardVerticalOffset;
      const height = Math.max(
        layout.y + layout.height - keyboardY,
        0
      );

      bottomHeight.value = withTiming(height, {
        duration: duration && duration > 10 ? duration : 300,
      });
    };

    const onKeyboardHide = () => {
      bottomHeight.value = withTiming(0, { duration: 300 });
    };

    const showSub =
      Platform.OS === "ios"
        ? Keyboard.addListener("keyboardWillShow", onKeyboardShow)
        : Keyboard.addListener("keyboardDidShow", onKeyboardShow);

    const hideSub =
      Platform.OS === "ios"
        ? Keyboard.addListener("keyboardWillHide", onKeyboardHide)
        : Keyboard.addListener("keyboardDidHide", onKeyboardHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardVerticalOffset, enabled, bottomHeight]);

  const animatedStyle = useAnimatedStyle(() => {
    if (behavior === "height") {
      return {
        height: initialHeightRef.current - bottomHeight.value,
        flex: bottomHeight.value > 0 ? 0 : undefined,
      };
    }
    if (behavior === "padding") {
      return {
        paddingBottom: bottomHeight.value,
      };
    }
    return {};
  });

  const positionAnimatedStyle = useAnimatedStyle(() => ({
    bottom: bottomHeight.value,
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    const layout = event.nativeEvent.layout;
    layoutRef.current = layout;

    if (!initialHeightRef.current) {
      initialHeightRef.current = layout.height;
    }

    if (onLayout) {
      onLayout(event);
    }
  };

  const renderContent = () => {
    if (behavior === "position") {
      return (
        <Animated.View
          style={[contentContainerStyle, positionAnimatedStyle]}
        >
          {children}
        </Animated.View>
      );
    }
    // For "padding" and "height", children are rendered directly
    return children;
  };

  // Web: fall back to normal KeyboardAvoidingView
  if (Platform.OS === "web") {
    return (
      <KeyboardAvoidingView
        behavior={behavior}
        style={style}
        contentContainerStyle={contentContainerStyle}
        {...leftoverProps}
      >
        {children}
      </KeyboardAvoidingView>
    );
  }

  return (
    <Animated.View
      ref={ref}
      style={[style, animatedStyle]}
      onLayout={handleLayout}
      {...leftoverProps}
    >
      {renderContent()}
    </Animated.View>
  );
});

KeyboardAvoidingAnimatedView.displayName = "KeyboardAvoidingAnimatedView";

export default KeyboardAvoidingAnimatedView;
