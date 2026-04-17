// Importa os ícones prontos da biblioteca do Expo (Ionicons)
import { Ionicons } from "@expo/vector-icons";

// Importa o sistema de navegação por abas (Tabs) do Expo Router
import { Tabs } from "expo-router";

// Importa o hook personalizado para acessar o tema (dark/light)
import { useTheme } from "../context/ThemeContext";

// Componente principal que define o layout das abas do aplicativo
export default function TabLayout() {
  
  // Obtém o estado do modo escuro (true ou false)
  const { darkMode } = useTheme();

  // Objeto de tema com cores dinâmicas baseadas no darkMode
  const theme = {
    tabBar: darkMode ? "#1e293b" : "#ffffff", // Cor de fundo da barra inferior
    active: "#3b82f6", // Cor do ícone ativo
    inactive: darkMode ? "#94a3b8" : "#64748b", // Cor dos ícones inativos
    border: darkMode ? "#334155" : "#e2e8f0", // Cor da borda superior da tab
  };

  return (
    // Componente responsável por gerenciar as abas do app
    <Tabs
      screenOptions={{
        // Remove o cabeçalho padrão (header) das telas
        headerShown: false,

        // 🎨 Estilo da barra inferior (tab bar)
        tabBarStyle: {
          backgroundColor: theme.tabBar, // Aplica cor de fundo dinâmica
          borderTopColor: theme.border, // Aplica cor da borda superior
        },

        // Define a cor do ícone quando a aba está ativa
        tabBarActiveTintColor: theme.active,

        // Define a cor do ícone quando a aba está inativa
        tabBarInactiveTintColor: theme.inactive,
      }}
    >

      {/* 🏠 Tela inicial */}
      <Tabs.Screen
        name="index" // Nome do arquivo da tela (index.tsx)
        options={{
          title: "Home", // Nome exibido na barra
          tabBarIcon: ({ color, size }) => (
            // Ícone da aba (recebe cor e tamanho automaticamente)
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />

      {/* 🔍 Tela de busca/exploração */}
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explorar",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
        }}
      />

      {/* 📖 Tela que lista as receitas */}
      <Tabs.Screen
        name="ver-receitas"
        options={{
          title: "Receitas",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />

      {/* ⚙️ Tela de configurações */}
      <Tabs.Screen
        name="configuracoes"
        options={{
          title: "Config",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />

      {/* 🔒 Telas ocultas (não aparecem na barra de navegação) */}

      {/* Tela usada para adicionar uma nova receita */}
      <Tabs.Screen name="adicionar" options={{ href: null }} />

      {/* Tela usada para editar uma receita existente */}
      <Tabs.Screen name="editar-receita" options={{ href: null }} />

      {/* Tela que mostra os detalhes completos da receita */}
      <Tabs.Screen name="receita-detalhes" options={{ href: null }} />

    </Tabs>
  );
}