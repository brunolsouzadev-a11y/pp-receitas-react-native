// Temas prontos do React Navigation
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";

// Navegação em stack (telas empilhadas)
import { Stack } from "expo-router";

// Toast global (notificações)
import Toast from "react-native-toast-message";

// Contexto de tema (criado por você)
import { ThemeProvider, useTheme } from "./context/ThemeContext";

// 🔹 Componente interno que usa o contexto
function LayoutContent() {

  // Pega tema global
  const { darkMode, isLoading } = useTheme();

  // ⏳ Evita renderizar antes de carregar o tema
  if (isLoading) {
    return null;
  }

  // Define tema da navegação (dark/light)
  const navigationTheme = darkMode ? DarkTheme : DefaultTheme;

  return (
    // Aplica tema no sistema de navegação
    <NavigationThemeProvider value={navigationTheme}>

      {/* 📱 Stack de navegação */}
      <Stack
        screenOptions={{
          headerShown: false, // remove header padrão

          // 🎨 Cor de fundo global das telas
          contentStyle: {
            backgroundColor: darkMode ? "#0f172a" : "#f8fafc",
          },
        }}
      >
        {/* 📂 Grupo principal de telas (tabs) */}
        <Stack.Screen name="(tabs)" />

        {/* 📌 Tela modal (caso exista) */}
        <Stack.Screen name="modal" />
      </Stack>

      {/* 🔔 Toast global (pode ser usado em qualquer tela) */}
      <Toast />
    </NavigationThemeProvider>
  );
}

// 🔹 Componente raiz do app
export default function RootLayout() {
  return (
    // 🌍 Envolve o app inteiro com o contexto de tema
    <ThemeProvider>

      {/* Conteúdo principal */}
      <LayoutContent />

    </ThemeProvider>
  );
}