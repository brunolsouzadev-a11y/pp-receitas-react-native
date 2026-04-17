// AsyncStorage → funciona como um "banco de dados local" no celular
import AsyncStorage from "@react-native-async-storage/async-storage";

// Biblioteca para acessar galeria e câmera do dispositivo
import * as ImagePicker from "expo-image-picker";

// Hook de navegação entre telas
import { useRouter } from "expo-router";

// Hook para criar estados (inputs, listas, etc.)
import { useState } from "react";

// Componentes básicos do React Native
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Biblioteca de feedback visual (toast de sucesso/erro)
import Toast from "react-native-toast-message";

// Hook do tema (dark/light)
import { useTheme } from "../context/ThemeContext";

export default function AdicionarReceita() {

  const { darkMode } = useTheme();
  const router = useRouter();

  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    text: darkMode ? "#ffffff" : "#0f172a",
    inputBg: darkMode ? "#1e293b" : "#ffffff",
    border: darkMode ? "#334155" : "#e2e8f0",
    card: darkMode ? "#1e293b" : "#ffffff",
    primary: "#3b82f6",
  };

  const [titulo, setTitulo] = useState("");
  const [ingredientes, setIngredientes] = useState("");
  const [modoPreparo, setModoPreparo] = useState("");
  const [linkVideo, setLinkVideo] = useState("");
  const [imagens, setImagens] = useState<string[]>([]);

  // ✅ BULLET AUTOMÁTICO
  function handleIngredientes(text: string) {
    if (text.length === 1 && ingredientes === "") {
      setIngredientes("• " + text);
      return;
    }

    if (text.endsWith("\n")) {
      setIngredientes(text + "• ");
      return;
    }

    setIngredientes(text);
  }

  // 📷 Tirar foto
  async function tirarFoto() {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert("Permissão necessária", "Ative o acesso à câmera.");
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      quality: 1,
    });

    if (resultado.canceled) return;

    const uri = resultado.assets[0].uri;

    if (imagens.length >= 5) {
      Toast.show({
        type: "error",
        text1: "Limite atingido",
        text2: "Máximo de 5 imagens",
      });
      return;
    }

    setImagens((prev) => [...prev, uri]);
  }

  // 🖼️ Selecionar da galeria
  async function selecionarImagem() {
    const MAX = 5;

    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert("Permissão necessária", "Ative o acesso à galeria.");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (resultado.canceled) return;

    const novas = resultado.assets.map((a) => a.uri);

    if (imagens.length + novas.length > MAX) {
      Toast.show({
        type: "error",
        text1: "Limite atingido",
        text2: "Máximo de 5 imagens",
      });
      return;
    }

    setImagens((prev) => [...prev, ...novas]);
  }

  // 📱 Escolher entre câmera ou galeria
  function escolherImagem() {
    Alert.alert("Adicionar imagem", "Escolha uma opção", [
      {
        text: "📷 Tirar foto",
        onPress: tirarFoto,
      },
      {
        text: "🖼️ Escolher da galeria",
        onPress: selecionarImagem,
      },
      {
        text: "Cancelar",
        style: "cancel",
      },
    ]);
  }

  // 💾 Salvar receita
  async function salvarReceita() {
    if (!titulo || !ingredientes || !modoPreparo) {
      Toast.show({
        type: "error",
        text1: "Campos obrigatórios",
        text2: "Preencha todos os campos",
      });
      return;
    }

    const novaReceita = {
      id: Date.now().toString(),
      titulo,
      ingredientes,
      modoPreparo,
      linkVideo,
      imagens,
    };

    try {
      const dados = await AsyncStorage.getItem("receitas");
      const lista = dados ? JSON.parse(dados) : [];

      lista.push(novaReceita);

      await AsyncStorage.setItem("receitas", JSON.stringify(lista));

      Toast.show({
        type: "success",
        text1: "Receita salva 🍰",
        text2: "Tudo certo! Sua receita foi adicionada.",
      });

      setTitulo("");
      setIngredientes("");
      setModoPreparo("");
      setLinkVideo("");
      setImagens([]);

      router.push("/(tabs)/ver-receitas");

    } catch {
      Toast.show({
        type: "error",
        text1: "Erro",
        text2: "Não foi possível salvar",
      });
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>
        
        <Text style={[styles.title, { color: theme.text }]}>
          Nova Receita
        </Text>

        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Título"
          placeholderTextColor="#94a3b8"
          value={titulo}
          onChangeText={setTitulo}
        />

        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Ingredientes"
          placeholderTextColor="#94a3b8"
          value={ingredientes}
          onChangeText={handleIngredientes}
          multiline
        />

        <TextInput
          style={[styles.input, styles.multilineGrande, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Modo de preparo"
          placeholderTextColor="#94a3b8"
          value={modoPreparo}
          onChangeText={setModoPreparo}
          multiline
        />

        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Link do vídeo"
          placeholderTextColor="#94a3b8"
          value={linkVideo}
          onChangeText={setLinkVideo}
        />

        {/* 🔥 ALTERADO AQUI */}
        <TouchableOpacity
          style={[styles.botaoSecundario, { backgroundColor: theme.card }]}
          onPress={escolherImagem}
        >
          <Text style={{ color: theme.text }}>
            Adicionar imagem ({imagens.length}/5)
          </Text>
        </TouchableOpacity>

        <View style={styles.galeria}>
          {imagens.map((uri, index) => (
            <Image key={index} source={{ uri }} style={styles.previewImagem} />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.botaoPrimario, { backgroundColor: theme.primary }]}
          onPress={salvarReceita}
        >
          <Text style={styles.textoBotao}>
            Salvar Receita
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    gap: 15,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },

  multiline: {
    minHeight: 120,
    textAlignVertical: "top",
  },

  multilineGrande: {
    minHeight: 150,
    textAlignVertical: "top",
  },

  botaoPrimario: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  botaoSecundario: {
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  textoBotao: {
    color: "#fff",
    fontWeight: "bold",
  },

  galeria: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  previewImagem: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
});