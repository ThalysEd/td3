import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* A tela index (Login) é a porta de entrada principal */}
      <Stack.Screen name="index" />
      {/* O grupo (tabs) cuida das telas internas protegidas */}
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
