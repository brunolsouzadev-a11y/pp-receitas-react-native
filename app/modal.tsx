// Link → navegação declarativa do expo-router
import { Link } from "expo-router";

// Componentes básicos
import { StyleSheet, Text, View } from "react-native";

// Tema global
import { useTheme } from "./context/ThemeContext";

export default function ModalScreen() {

  // Pega o estado do tema (dark/light)
  const { darkMode } = useTheme();

  // 🎨 Cores dinâmicas
  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    text: darkMode ? "#ffffff" : "#0f172a",
    primary: "#3b82f6",
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* 🧾 TÍTULO */}
      <Text style={[styles.title, { color: theme.text }]}>
        Isso é um modal
      </Text>

      {/* 🔙 LINK PARA VOLTAR */}
      <Link href="/" dismissTo style={styles.link}>
        <Text style={[styles.linkText, { color: theme.primary }]}>
          Voltar para o início
        </Text>
      </Link>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
  },

  link: {
    marginTop: 20,
  },

  linkText: {
    fontSize: 16,
    fontWeight: "600",
  },
});