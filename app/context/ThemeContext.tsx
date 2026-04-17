// AsyncStorage → usado para salvar o tema (dark/light)
import AsyncStorage from "@react-native-async-storage/async-storage";

// Hooks do React para contexto e estado global
import React, {
  createContext, // cria o contexto global
  useContext, // consome o contexto
  useEffect, // executa ao iniciar
  useState, // estado interno
} from "react";

// Tipagem do contexto
type ThemeContextType = {
  darkMode: boolean;     // controla se está em modo escuro
  toggleTheme: () => void; // função para alternar tema
  isLoading: boolean;    // indica se ainda está carregando o tema
};

// Criação do contexto com valores padrão
const ThemeContext = createContext<ThemeContextType>({
  darkMode: true,
  toggleTheme: () => {},
  isLoading: true,
});

// Provider → envolve o app inteiro
export function ThemeProvider({ children }: { children: React.ReactNode }) {

  // Estado do tema
  const [darkMode, setDarkMode] = useState(true);

  // Estado de carregamento (evita bug visual ao iniciar)
  const [isLoading, setIsLoading] = useState(true);

  // Executa ao iniciar o app
  useEffect(() => {
    carregarTema();
  }, []);

  // 📥 Carrega o tema salvo no dispositivo
  async function carregarTema() {
    try {
      const temaSalvo = await AsyncStorage.getItem("darkMode");

      // Se existir valor salvo, aplica
      if (temaSalvo !== null) {
        setDarkMode(JSON.parse(temaSalvo));
      }
    } catch (error) {
      console.log("Erro ao carregar tema:", error);
    } finally {
      // Finaliza loading
      setIsLoading(false);
    }
  }

  // 🔁 Alterna entre dark/light e salva
  async function toggleTheme() {
    try {
      setDarkMode((prev) => {
        const novoValor = !prev;

        // Salva no AsyncStorage
        AsyncStorage.setItem("darkMode", JSON.stringify(novoValor));

        return novoValor;
      });
    } catch (error) {
      console.log("Erro ao salvar tema:", error);
    }
  }

  return (
    // Disponibiliza globalmente para o app
    <ThemeContext.Provider value={{ darkMode, toggleTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook customizado para usar o tema facilmente
export function useTheme() {
  return useContext(ThemeContext);
}