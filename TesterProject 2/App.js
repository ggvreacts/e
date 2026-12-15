import React, { useReducer, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import {
  createInitialState,
  evenGameReducer,
} from "./src/features/even-game/evenGameReducer";

const Stack = createStackNavigator();

const colors = {
  ink: "#26004D",
  cream: "#F7FF00",
  yellow: "#B6FF00",
  coral: "#FF00A8",
  teal: "#00F5D4",
  blue: "#5D00FF",
  white: "#FFFFFF",
};

function PrimaryButton({ title, onPress, disabled = false, style, lightText = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          lightText && styles.buttonTextLight,
          disabled && styles.buttonTextDisabled,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.page}>
      <StatusBar style="dark" />
      <View style={styles.homeCard}>
        <Text style={styles.kicker}>EVEN STEVEN'S</Text>
        <Text style={styles.title}># - # = 0</Text>
        <Text style={styles.subtitle}>Stupid Spinning Game</Text>

        <PrimaryButton
          title="Single Player"
          onPress={() => navigation.navigate("Game", { mode: "single" })}
        />
        <PrimaryButton
          title="Local Multiplayer"
          onPress={() => navigation.navigate("Setup")}
          style={styles.secondaryButton}
          lightText
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate("HowTo")}
          style={({ pressed }) => [styles.linkButton, pressed && styles.buttonPressed]}
        >
          <Text style={styles.linkText}>How to Play</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function HowToScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.screenTitle}>How to Play</Text>
        <View style={styles.infoCard}>
          <Text style={styles.step}>1. Spin clockwise the required number of times.</Text>
          <Text style={styles.step}>2. Spin counterclockwise the same number.</Text>
          <Text style={styles.step}>3. Submit. Both counters must match exactly.</Text>
          <Text style={styles.step}>4. A mismatch eliminates that player.</Text>
        </View>
        <View style={[styles.infoCard, styles.warningCard]}>
          <Text style={styles.warningTitle}>Stay safe</Text>
          <Text style={styles.bodyText}>
            Play only in a safe, open area. Stop if you feel dizzy, uncomfortable,
            or unsafe. This game is an interface prototype and does not use motion sensors.
          </Text>
        </View>
        <PrimaryButton title="Back" onPress={() => navigation.goBack()} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SetupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [players, setPlayers] = useState([]);
  const trimmed = name.trim();
  const duplicate = players.some(
    (player) => player.toLowerCase() === trimmed.toLowerCase()
  );

  function addPlayer() {
    if (!trimmed || duplicate) return;
    setPlayers([...players, trimmed]);
    setName("");
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.screenTitle}>Player Setup</Text>
        <Text style={styles.bodyText}>Add at least 2 unique player names.</Text>
        <View style={styles.row}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Player name"
            placeholderTextColor="#7A7A7A"
            style={styles.input}
            onSubmitEditing={addPlayer}
            returnKeyType="done"
          />
          <Pressable
            accessibilityRole="button"
            onPress={addPlayer}
            disabled={!trimmed || duplicate}
            style={[styles.addButton, (!trimmed || duplicate) && styles.buttonDisabled]}
          >
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>
        {(duplicate || (!trimmed && name.length > 0)) && (
          <Text style={styles.errorText}>
            {duplicate ? "Names must be unique." : "Name cannot be empty."}
          </Text>
        )}
        {players.map((player, index) => (
          <View key={player} style={styles.playerRow}>
            <Text style={styles.playerName}>{player}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${player}`}
              onPress={() => setPlayers(players.filter((_, playerIndex) => playerIndex !== index))}
              style={styles.removeButton}
            >
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          </View>
        ))}
        <PrimaryButton
          title="Start Match"
          disabled={players.length < 2}
          onPress={() => navigation.navigate("Game", { mode: "multiplayer", players })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function SpinButton({ title, direction, onPress, count, requiredCount, disabled }) {
  const rotation = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  React.useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  function spin() {
    onPress();
    if (reduceMotion) return;
    rotation.setValue(0);
    // Mirroring the counterclockwise glyph reverses the visible rotation.
    Animated.timing(rotation, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }

  const rotate = rotation.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-220deg", "0deg", "220deg"],
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. Current count ${count} of ${requiredCount}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={spin}
      style={({ pressed }) => [
        styles.spinButton,
        direction === "clockwise" ? styles.clockwise : styles.counterclockwise,
        disabled && styles.spinButtonDisabled,
        pressed && styles.buttonPressed,
      ]}
    >
      <Animated.Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[
          styles.arrow,
          direction === "counterclockwise" && styles.counterclockwiseArrow,
          { transform: [{ scaleX: direction === "counterclockwise" ? -1 : 1 }, { rotate }] },
        ]}
      >
        ↻
      </Animated.Text>
      <Text
        style={[
          styles.spinTitle,
          direction === "counterclockwise" && styles.counterclockwiseSpinText,
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.spinCount,
          direction === "counterclockwise" && styles.counterclockwiseSpinText,
        ]}
      >
        {count} / {requiredCount}
      </Text>
    </Pressable>
  );
}

function GameScreen({ route, navigation }) {
  const mode = route.params?.mode || "single";
  const players = route.params?.players;
  const [state, dispatch] = useReducer(
    evenGameReducer,
    createInitialState(mode),
    (initial) => {
      if (mode === "single") {
        return evenGameReducer(initial, {
          type: "START_MATCH",
          mode: "single",
          players: ["You"],
        });
      }
      return evenGameReducer(initial, {
        type: "START_MATCH",
        mode: "multiplayer",
        players,
      });
    }
  );

  const activeName =
    state.mode === "single" ? "You" : state.players[state.currentPlayerIndex]?.name;

  function submit() {
    dispatch({ type: "SUBMIT_RESULT" });
  }

  if (state.phase === "result" || state.phase === "gameOver") {
    const balanced = state.lastResult?.balanced;
    const winner =
      state.phase === "gameOver" && state.winner
        ? `${state.winner} wins!`
        : state.phase === "gameOver"
          ? state.mode === "single"
            ? "You lost"
            : "Draw"
          : null;

    return (
      <SafeAreaView style={styles.page}>
        <View style={styles.resultCard}>
          {winner ? (
            <>
              <Text style={styles.resultKicker}>MATCH OVER</Text>
              <Text style={styles.resultTitle}>{winner}</Text>
              {state.mode === "multiplayer" && (
                <Text style={styles.resultMessage}>
                  {winner === "Draw" ? "No players remain." : "The last remaining player stays standing."}
                </Text>
              )}
            </>
          ) : (
            <>
              <Text style={styles.resultKicker}>
                {state.lastResult?.name || "Result"}
              </Text>
              <Text style={balanced ? styles.balanced : styles.eliminated}>
                {balanced ? "BALANCED" : "ELIMINATED"}
              </Text>
              <Text style={styles.resultMessage}>
                {balanced
                  ? "Clockwise and counterclockwise counts match."
                  : "The counters did not match exactly."}
              </Text>
            </>
          )}

          {state.phase === "result" ? (
            <PrimaryButton title="Continue" onPress={() => dispatch({ type: "CONTINUE" })} />
          ) : (
            <>
              {state.mode === "single" && (
                <Text style={styles.stat}>
                  Rounds completed: {state.players[0]?.roundsCompleted || 0}
                </Text>
              )}
              <PrimaryButton
                title="Play Again"
                onPress={() => navigation.navigate("Home")}
              />
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.gameContent}>
        <View style={styles.gameHeader}>
          <Text style={styles.activeName}>{activeName}</Text>
          <Text style={styles.roundText}>Round {state.roundNumber}</Text>
        </View>
        <View style={styles.requiredCard}>
          <Text style={styles.requiredLabel}>Required spins</Text>
          <Text style={styles.requiredCount}>{state.requiredCount}</Text>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>Clockwise {state.clockwiseCount}</Text>
          <Text style={styles.progressText}>Counter {state.counterclockwiseCount}</Text>
        </View>

        <View style={styles.spinRow}>
          <SpinButton
            title="Clockwise"
            direction="clockwise"
            count={state.clockwiseCount}
            requiredCount={state.requiredCount}
            disabled={state.counterclockwiseStarted}
            onPress={() => dispatch({ type: "SPIN_CLOCKWISE" })}
          />
          <SpinButton
            title="Counter"
            direction="counterclockwise"
            count={state.counterclockwiseCount}
            requiredCount={state.requiredCount}
            disabled={state.clockwiseCount === 0}
            onPress={() => dispatch({ type: "SPIN_COUNTERCLOCKWISE" })}
          />
        </View>

        <View style={styles.utilityRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled:
                state.counterclockwiseStarted || state.clockwiseCount === 0,
            }}
            disabled={
              state.counterclockwiseStarted || state.clockwiseCount === 0
            }
            onPress={() => dispatch({ type: "UNDO_CLOCKWISE" })}
            style={[
              styles.utilityButton,
              (state.counterclockwiseStarted || state.clockwiseCount === 0) &&
                styles.utilityButtonDisabled,
            ]}
          >
            <Text style={styles.utilityText}>Undo CW</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: state.counterclockwiseCount === 0 }}
            disabled={state.counterclockwiseCount === 0}
            onPress={() => dispatch({ type: "UNDO_COUNTERCLOCKWISE" })}
            style={[
              styles.utilityButton,
              state.counterclockwiseCount === 0 &&
                styles.utilityButtonDisabled,
            ]}
          >
            <Text style={styles.utilityText}>Undo CCW</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: state.counterclockwiseStarted }}
            disabled={state.counterclockwiseStarted}
            onPress={() => dispatch({ type: "RESET_TURN" })}
            style={[
              styles.utilityButton,
              state.counterclockwiseStarted && styles.utilityButtonDisabled,
            ]}
          >
            <Text style={styles.utilityText}>Reset Turn</Text>
          </Pressable>
        </View>

        <PrimaryButton
          title="Submit Result"
          onPress={submit}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  page: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: "center" },
  gameContent: { flexGrow: 1, padding: 20 },
  homeCard: { flex: 1, justifyContent: "center", padding: 24 },
  kicker: { textAlign: "center", color: colors.coral, fontWeight: "900", letterSpacing: 3 },
  title: { textAlign: "center", color: colors.ink, fontSize: 52, fontWeight: "900", marginTop: 4 },
  subtitle: { textAlign: "center", color: colors.ink, fontSize: 20, marginBottom: 52 },
  screenTitle: { color: colors.ink, fontSize: 34, fontWeight: "900", marginBottom: 16 },
  bodyText: { color: colors.ink, fontSize: 17, lineHeight: 24, marginBottom: 16 },
  button: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    paddingHorizontal: 18,
  },
  secondaryButton: { backgroundColor: colors.coral },
  buttonDisabled: { opacity: 0.42 },
  buttonPressed: { opacity: 0.72 },
  buttonText: { color: colors.ink, fontSize: 18, fontWeight: "800" },
  buttonTextLight: { color: colors.white },
  buttonTextDisabled: { color: colors.ink },
  linkButton: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  linkText: { color: colors.ink, fontSize: 17, fontWeight: "700", textDecorationLine: "underline" },
  infoCard: { backgroundColor: colors.white, borderRadius: 16, padding: 18, marginBottom: 16 },
  warningCard: { borderWidth: 2, borderColor: colors.yellow },
  warningTitle: { color: colors.ink, fontSize: 20, fontWeight: "900", marginBottom: 8 },
  step: { color: colors.ink, fontSize: 17, lineHeight: 26, marginBottom: 8 },
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  input: {
    flex: 1,
    minHeight: 54,
    borderWidth: 2,
    borderColor: colors.blue,
    borderRadius: 12,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    color: colors.ink,
  },
  addButton: {
    minWidth: 72,
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: colors.ink, fontWeight: "800" },
  errorText: { color: "#A52A2A", marginBottom: 12, fontWeight: "700" },
  playerRow: {
    minHeight: 52,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  playerName: { color: colors.ink, fontSize: 18, fontWeight: "700" },
  removeButton: { minHeight: 40, justifyContent: "center", paddingHorizontal: 8 },
  removeText: { color: "#A52A2A", fontWeight: "800" },
  gameHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  activeName: { color: colors.ink, fontSize: 26, fontWeight: "900" },
  roundText: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  requiredCard: {
    alignItems: "center",
    justifyContent: "center",
    height: 150,
    borderRadius: 22,
    backgroundColor: colors.yellow,
    marginVertical: 16,
  },
  requiredLabel: { color: colors.ink, fontSize: 16, fontWeight: "800" },
  requiredCount: { color: colors.ink, fontSize: 68, lineHeight: 76, fontWeight: "900" },
  progressRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 10 },
  progressText: { color: colors.ink, fontSize: 16, fontWeight: "800" },
  spinRow: { flexDirection: "row", gap: 10 },
  spinButton: {
    flex: 1,
    minHeight: 160,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  clockwise: { backgroundColor: colors.coral },
  counterclockwise: { backgroundColor: colors.blue },
  arrow: { color: colors.ink, fontSize: 40, lineHeight: 44 },
  counterclockwiseArrow: { color: colors.white },
  spinTitle: { color: colors.ink, fontSize: 18, fontWeight: "900" },
  counterclockwiseSpinText: { color: colors.white },
  spinCount: { color: colors.ink, fontSize: 16, marginTop: 4 },
  spinButtonDisabled: { opacity: 0.42 },
  utilityRow: { flexDirection: "row", gap: 8, marginVertical: 12 },
  utilityButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  utilityButtonDisabled: { opacity: 0.42 },
  utilityText: { color: colors.ink, fontWeight: "800", textAlign: "center" },
  resultCard: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  resultKicker: { textAlign: "center", color: colors.ink, fontSize: 18, fontWeight: "800" },
  resultTitle: { textAlign: "center", color: colors.teal, fontSize: 44, fontWeight: "900", marginVertical: 12 },
  balanced: { textAlign: "center", color: colors.teal, fontSize: 42, fontWeight: "900", marginVertical: 12 },
  eliminated: { textAlign: "center", color: colors.coral, fontSize: 38, fontWeight: "900", marginVertical: 12 },
  resultMessage: { textAlign: "center", color: colors.ink, fontSize: 17, marginBottom: 28 },
  stat: { textAlign: "center", color: colors.ink, fontSize: 20, fontWeight: "800", marginBottom: 20 },
};

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: colors.cream },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: "800" },
          contentStyle: { backgroundColor: colors.cream },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="HowTo" component={HowToScreen} options={{ title: "How to Play" }} />
        <Stack.Screen name="Setup" component={SetupScreen} options={{ title: "Setup" }} />
        <Stack.Screen name="Game" component={GameScreen} options={{ title: "Even Game" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
