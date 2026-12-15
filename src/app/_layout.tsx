import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="jelajah" />
      <Stack.Screen name="laporan" />
      <Stack.Screen name="profil" />
    </Stack>
  );
}