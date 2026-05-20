import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function TabLayout() {
  const [autenticado, setAutenticado] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;

    const verificarAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("@token_api");
        if (isMounted) {
          setAutenticado(!!token);
        }
      } catch (error) {
        if (isMounted) setAutenticado(false);
      }
    };

    verificarAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  if (autenticado === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000000",
        }}
      >
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!autenticado) {
    return <Redirect href="/" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: "#666666",
        tabBarStyle: {
          backgroundColor: "#0a0a0a",
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="evolucao" options={{ title: "Evolução" }} />
      <Tabs.Screen name="historico" options={{ title: "Histórico" }} />
    </Tabs>
  );
}
