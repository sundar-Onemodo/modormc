import { Image } from "expo-image";
import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface ModoSplashScreenProps {
  onFinish: () => void;
}

const SPLASH_HOLD_MS = 1700;

export function ModoSplashScreen({ onFinish }: ModoSplashScreenProps) {
  const [logoScale] = useState(() => new Animated.Value(0.72));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [ringScale] = useState(() => new Animated.Value(0.85));
  const [ringOpacity] = useState(() => new Animated.Value(0));
  const [textTranslateY] = useState(() => new Animated.Value(20));
  const [textOpacity] = useState(() => new Animated.Value(0));
  const [progressScaleX] = useState(() => new Animated.Value(0));
  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [containerScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let isMounted = true;

    const entranceAnimation = Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.timing(ringOpacity, {
            toValue: 0.45,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(ringScale, {
            toValue: 1.28,
            duration: 950,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(240),
        Animated.parallel([
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 450,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(textTranslateY, {
            toValue: 0,
            duration: 450,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(300),
        Animated.timing(progressScaleX, {
          toValue: 1,
          duration: SPLASH_HOLD_MS - 300,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]);

    entranceAnimation.start();

    const exitTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 360,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(containerScale, {
          toValue: 1.04,
          duration: 360,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished && isMounted) {
          onFinish();
        }
      });
    }, SPLASH_HOLD_MS);

    return () => {
      isMounted = false;
      clearTimeout(exitTimer);
      entranceAnimation.stop();
    };
  }, [
    containerOpacity,
    containerScale,
    logoOpacity,
    logoScale,
    onFinish,
    progressScaleX,
    ringOpacity,
    ringScale,
    textOpacity,
    textTranslateY,
  ]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor="#7A0309" />

      {/* Subtle ambient background rings */}
      <View style={styles.bgGlowTop} />
      <View style={styles.bgGlowBottom} />

      <View style={styles.centerContent}>
        {/* Animated pulse ring + Logo */}
        <View style={styles.logoArea}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.logoFrame,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image
              source={require("../../assets/images/app_icon.png")}
              style={styles.logoImage}
              contentFit="cover"
            />
          </Animated.View>
        </View>

        {/* Animated Brand Title */}
        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <View style={styles.brandRow}>
            <Text style={styles.brandMain}>MODO RMC</Text>
          </View>
          <View style={styles.patronsBadge}>
            <Text style={styles.patronsText}>PATRONS</Text>
          </View>
          <Text style={styles.tagline}>
            Ready-Mix Concrete Sales & Operations
          </Text>
        </Animated.View>
      </View>

      {/* Bottom animated progress indicator */}
      <View style={styles.footer}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                transform: [{ scaleX: progressScaleX }],
              },
            ]}
          />
        </View>
        <Text style={styles.footerCaption}>Loading workspace...</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#8C030A",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 9999,
    elevation: 9999,
    overflow: "hidden",
  },
  bgGlowTop: {
    position: "absolute",
    top: -120,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#B91C1C",
    opacity: 0.35,
  },
  bgGlowBottom: {
    position: "absolute",
    bottom: -140,
    left: -100,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "#450A0A",
    opacity: 0.45,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  logoArea: {
    width: 170,
    height: 170,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  pulseRing: {
    position: "absolute",
    width: 148,
    height: 148,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.7)",
  },
  logoFrame: {
    width: 142,
    height: 142,
    borderRadius: 32,
    overflow: "hidden",
    backgroundColor: "#96030B",
    borderWidth: 2.5,
    borderColor: "rgba(255, 255, 255, 0.88)",
    ...Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.38,
        shadowRadius: 20,
      },
      android: {
        elevation: 14,
      },
    }),
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  textBlock: {
    alignItems: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  brandMain: {
    fontSize: 30,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 1.8,
  },
  patronsBadge: {
    marginTop: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 999,
  },
  patronsText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#8C030A",
    letterSpacing: 3,
  },
  tagline: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.85)",
    letterSpacing: 0.4,
    textAlign: "center",
  },
  footer: {
    width: "100%",
    alignItems: "center",
    paddingBottom: 52,
    paddingHorizontal: 48,
  },
  progressTrack: {
    width: 160,
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.24)",
    overflow: "hidden",
  },
  progressFill: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  footerCaption: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.72)",
    letterSpacing: 0.6,
  },
});
