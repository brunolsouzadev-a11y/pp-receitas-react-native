// AsyncStorage → usado para ler e atualizar as receitas salvas
import AsyncStorage from "@react-native-async-storage/async-storage";

// Biblioteca para acessar imagens da galeria
import * as ImagePicker from "expo-image-picker";

// Hooks de navegação e parâmetros da rota
import { useLocalSearchParams, useRouter } from "expo-router";

// Hooks do React
import { useEffect, useState } from "react";

// Componentes do React Native
import {
  Alert, // usado para mensagens e confirmações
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

// Tema (dark/light)
import { useTheme } from "../context/ThemeContext";

// Tipagem da receita (TypeScript)
type Receita = {
  id: string;
  titulo: string;
  ingredientes: string;
  modoPreparo: string;
  linkVideo?: string;
  imagens?: string[];
  imagem?: string; // compatibilidade com versões antigas
};

export default function EditarReceita() {

  // Tema e navegação
  const { darkMode } = useTheme();
  const router = useRouter();

  // 🎨 Cores dinâmicas
  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    text: darkMode ? "#ffffff" : "#0f172a",
    inputBg: darkMode ? "#1e293b" : "#ffffff",
    border: darkMode ? "#334155" : "#e2e8f0",
    card: darkMode ? "#1e293b" : "#ffffff",
    primary: "#3b82f6",
  };

  // 📌 Pega o ID da receita via parâmetro da rota
  const params = useLocalSearchParams();
  const receitaId = Array.isArray(params.id) ? params.id[0] : params.id;

  // 📌 Estados dos campos
  const [titulo, setTitulo] = useState("");
  const [ingredientes, setIngredientes] = useState("");
  const [modoPreparo, setModoPreparo] = useState("");
  const [linkVideo, setLinkVideo] = useState("");
  const [imagens, setImagens] = useState<string[]>([]);

  // 🔄 Carrega a receita quando a tela abre ou muda o ID
  useEffect(() => {
    carregarReceita();
  }, [receitaId]);

  // ✅ Corrige receitas antigas que não tinham "•"
  function formatarIngredientes(texto: string) {
    return texto
      .split("\n")
      .map((linha) => {
        const limpa = linha.trim();

        if (!limpa) return "";

        if (limpa.startsWith("•")) return limpa;

        return "• " + limpa;
      })
      .join("\n");
  }

  // 📥 Busca a receita no AsyncStorage
  async function carregarReceita() {
    if (!receitaId) return;

    const dados = await AsyncStorage.getItem("receitas");
    if (!dados) return;

    const lista: Receita[] = JSON.parse(dados);

    // 🔍 Encontra a receita pelo ID
    const receita = lista.find(
      (r) => String(r.id) === String(receitaId)
    );

    // Se não encontrar → erro + redirecionamento
    if (!receita) {
      Alert.alert("Erro", "Receita não encontrada");
      router.replace("/(tabs)/ver-receitas");
      return;
    }

    // Preenche os campos com os dados existentes
    setTitulo(receita.titulo);

    // 🔥 Normaliza ingredientes antigos
    setIngredientes(formatarIngredientes(receita.ingredientes));

    setModoPreparo(receita.modoPreparo);
    setLinkVideo(receita.linkVideo || "");

    // Trata compatibilidade de imagens (array ou único)
    if (Array.isArray(receita.imagens)) {
      setImagens(receita.imagens);
    } else if (receita.imagem) {
      setImagens([receita.imagem]);
    } else {
      setImagens([]);
    }
  }

  // ✍️ Adiciona bullet automaticamente ao digitar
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

  // ❌ Remove imagem da lista
  function removerImagem(index: number) {
    setImagens((prev) => prev.filter((_, i) => i !== index));
  }

  // 📸 Seleciona imagens
  async function selecionarImagem() {
    const MAX = 5;

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (resultado.canceled) return;

    const novas = resultado.assets.map((a) => a.uri);

    if (imagens.length + novas.length > MAX) {
      Alert.alert("Limite", "Máximo de 5 imagens");
      return;
    }

    setImagens((prev) => [...prev, ...novas]);
  }

  // 💾 Salva alterações (UPDATE)
  async function salvarAlteracoes() {

    // Validação
    if (!titulo || !ingredientes || !modoPreparo) {
      Alert.alert("Atenção", "Preencha os campos obrigatórios");
      return;
    }

    const dados = await AsyncStorage.getItem("receitas");
    if (!dados) return;

    const lista: Receita[] = JSON.parse(dados);

    // 🔥 Atualiza apenas a receita editada
    const novaLista = lista.map((r) =>
      String(r.id) === String(receitaId)
        ? {
            ...r,
            titulo,
            ingredientes,
            modoPreparo,
            linkVideo,
            imagens,
          }
        : r
    );

    // Salva lista atualizada
    await AsyncStorage.setItem("receitas", JSON.stringify(novaLista));

    // Feedback + redirecionamento
    Alert.alert("Sucesso", "Receita atualizada!", [
      {
        text: "OK",
        onPress: () => router.replace("/(tabs)/ver-receitas"),
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>

        {/* Título */}
        <Text style={[styles.title, { color: theme.text }]}>
          Editar Receita
        </Text>

        {/* Inputs */}
        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Título"
          value={titulo}
          onChangeText={setTitulo}
        />

        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Ingredientes"
          value={ingredientes}
          onChangeText={handleIngredientes}
          multiline
        />

        <TextInput
          style={[styles.input, styles.multilineGrande, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Modo de preparo"
          value={modoPreparo}
          onChangeText={setModoPreparo}
          multiline
        />

        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          placeholder="Link do vídeo"
          value={linkVideo}
          onChangeText={setLinkVideo}
        />

        {/* 🖼️ Lista de imagens */}
        {imagens.map((uri, index) => (
          <View key={index} style={{ marginTop: 10 }}>
            <Image source={{ uri }} style={styles.imagem} />

            {/* Botão para remover imagem */}
            <TouchableOpacity
              onPress={() => removerImagem(index)}
              style={styles.botaoRemover}
            >
              <Text style={{ color: "#fff" }}>X</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Botões */}
        <TouchableOpacity
          style={[styles.botaoSecundario, { backgroundColor: theme.card }]}
          onPress={selecionarImagem}
        >
          <Text style={{ color: theme.text }}>
            Adicionar imagem ({imagens.length}/5)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botaoPrimario, { backgroundColor: theme.primary }]}
          onPress={salvarAlteracoes}
        >
          <Text style={styles.textoBotao}>
            Salvar Alterações
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// 🎨 Estilos da tela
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

  imagem: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },

  botaoRemover: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "red",
    padding: 6,
    borderRadius: 20,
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
});