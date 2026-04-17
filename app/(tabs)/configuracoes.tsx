// AsyncStorage → usado aqui para remover os dados salvos (receitas)
import AsyncStorage from "@react-native-async-storage/async-storage";

// Componentes do React Native para UI e interação
import {
  Alert, // usado para confirmação (ex: apagar dados)
  StyleSheet,
  Switch, // botão de ligar/desligar (toggle)
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Hook do tema (dark/light mode)
import { useTheme } from "../context/ThemeContext";

export default function Configuracoes() {

  // Obtém estado do tema e função para alternar
  const { darkMode, toggleTheme } = useTheme();

  // 🎨 Cores dinâmicas baseadas no tema
  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#ffffff" : "#0f172a",
    subText: darkMode ? "#cbd5f5" : "#475569",
    border: darkMode ? "#334155" : "#e2e8f0",
  };

  // 🗑️ Função para apagar todas as receitas
  const limparReceitas = async () => {

    // Exibe um alerta de confirmação antes de apagar
    Alert.alert(
      "Atenção",
      "Tem certeza que deseja apagar todas as receitas?",
      [
        { text: "Cancelar", style: "cancel" }, // botão cancelar
        {
          text: "Apagar",
          style: "destructive", // estilo de ação perigosa
          onPress: async () => {

            // Remove os dados salvos no AsyncStorage
            await AsyncStorage.removeItem("receitas");

            // Feedback para o usuário
            Alert.alert("Sucesso", "Todas as receitas foram apagadas.");
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Título da tela */}
      <Text style={[styles.title, { color: theme.text }]}>
        ⚙️ Configurações
      </Text>

      {/* 🌙 Tema (modo escuro) */}
      <View
        style={[
          styles.item,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <View>
          {/* Texto principal */}
          <Text style={[styles.text, { color: theme.text }]}>
            Modo Escuro
          </Text>

          {/* Texto secundário */}
          <Text style={[styles.subText, { color: theme.subText }]}>
            Ativar tema escuro no aplicativo
          </Text>
        </View>

        {/* Switch que ativa/desativa o dark mode */}
        <Switch
          value={darkMode} // valor atual
          onValueChange={toggleTheme} // função que alterna o tema
          trackColor={{ false: "#cbd5f5", true: "#38bdf8" }} // cor da trilha
          thumbColor={darkMode ? "#ffffff" : "#f1f5f9"} // cor do botão
        />
      </View>

      {/* 🗑️ Botão para apagar todas as receitas */}
      <TouchableOpacity
        style={[
          styles.item,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
        onPress={limparReceitas} // chama função de exclusão
      >
        <Text style={{ color: "#ef4444", fontSize: 16, fontWeight: "600" }}>
          🗑️ Apagar todas as receitas
        </Text>
      </TouchableOpacity>

      {/* 🔒 Informações sobre privacidade */}
      <View
        style={[
          styles.itemColumn,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.text, { color: theme.text }]}>
          🔒 Privacidade e Armazenamento
        </Text>

        {/* Explica que os dados são locais */}
        <Text style={[styles.subText, { color: theme.subText }]}>
          Suas receitas são armazenadas localmente no seu dispositivo.
        </Text>

        <Text style={[styles.subText, { color: theme.subText }]}>
          Este aplicativo não utiliza servidores externos no momento, garantindo mais privacidade.
        </Text>

        {/* Aviso importante */}
        <Text
          style={[
            styles.subText,
            { color: theme.subText, marginTop: 8 },
          ]}
        >
          ⚠️ Ao desinstalar o aplicativo, suas receitas poderão ser removidas.
        </Text>
      </View>

      {/* ℹ️ Informações da versão do app */}
      <View
        style={[
          styles.item,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.text, { color: theme.text }]}>
            Versão
          </Text>

          <Text style={[styles.subText, { color: theme.subText }]}>
            1.0.0
          </Text>
        </View>
      </View>

    </View>
  );
}

// 🎨 Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 25,
  },

  item: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // 🔥 Layout em coluna (usado na parte de privacidade)
  itemColumn: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    gap: 6,
  },

  text: {
    fontSize: 16,
    fontWeight: "600",
  },

  subText: {
    fontSize: 13,
    marginTop: 4,
  },
});