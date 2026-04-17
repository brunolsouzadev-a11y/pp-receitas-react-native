// AsyncStorage → leitura e escrita das receitas
import AsyncStorage from "@react-native-async-storage/async-storage";

// Hooks de navegação e foco
import { useFocusEffect, useRouter } from "expo-router";

// Hooks do React
import { useCallback, useState } from "react";

// Componentes do React Native
import {
  Alert, // usado para confirmação de exclusão
  FlatList, // lista performática
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Toast → feedback visual mais amigável que Alert
import Toast from "react-native-toast-message";

// Tema
import { useTheme } from "../context/ThemeContext";

// Tipagem da receita
type Receita = {
  id: string;
  titulo: string;
  ingredientes: string;
  modoPreparo: string;
  linkVideo: string;
  imagem?: string | null;
  imagens?: string[];
};

export default function VerReceitas() {

  // Tema e navegação
  const { darkMode } = useTheme();
  const router = useRouter();

  // 🎨 Cores dinâmicas
  const theme = {
    background: darkMode ? "#0f172a" : "#ffffff",
    card: darkMode ? "#1e293b" : "#f8fafc",
    text: darkMode ? "#ffffff" : "#0f172a",
    subText: darkMode ? "#cbd5f5" : "#475569",
    border: darkMode ? "#334155" : "#e2e8f0",
    primary: "#3b82f6",
    danger: "#ef4444",
  };

  // 📌 Estados
  const [receitas, setReceitas] = useState<Receita[]>([]); // lista de receitas
  const [busca, setBusca] = useState(""); // texto da busca

  // 📥 Carrega receitas do storage
  async function carregarReceitas() {
    const dados = await AsyncStorage.getItem("receitas");

    if (dados) {
      setReceitas(JSON.parse(dados));
    } else {
      setReceitas([]);
    }
  }

  // 🔄 Atualiza sempre que a tela entra em foco
  useFocusEffect(
    useCallback(() => {
      carregarReceitas();
    }, [])
  );

  // 🗑️ EXCLUIR RECEITA COM CONFIRMAÇÃO
  function excluirReceita(id: string) {
    Alert.alert(
      "Excluir receita",
      "Tem certeza que deseja excluir esta receita?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",

          // 🔥 AÇÃO DE EXCLUSÃO
          async onPress() {
            try {
              // Remove receita pelo id
              const novaLista = receitas.filter((r) => r.id !== id);

              // Atualiza estado
              setReceitas(novaLista);

              // Persiste no storage
              await AsyncStorage.setItem(
                "receitas",
                JSON.stringify(novaLista)
              );

              // ✅ Feedback de sucesso
              Toast.show({
                type: "success",
                text1: "Removido com sucesso",
                text2: "Sua receita foi removida com sucesso",
              });

            } catch {

              // ❌ Feedback de erro
              Toast.show({
                type: "error",
                text1: "Erro ao excluir",
                text2: "Tente novamente 😢",
              });
            }
          },
        },
      ]
    );
  }

  // 🔍 FILTRO DE BUSCA
  const receitasFiltradas = receitas.filter((receita) =>
    receita.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* 🧾 TÍTULO */}
      <Text style={[styles.tituloPagina, { color: theme.text }]}>
        Minhas Receitas
      </Text>

      {/* 🔍 CAMPO DE BUSCA */}
      <TextInput
        style={[
          styles.busca,
          {
            backgroundColor: theme.card,
            color: theme.text,
            borderColor: theme.border,
          },
        ]}
        placeholder="🔎 Buscar receita..."
        placeholderTextColor={theme.subText}
        value={busca}
        onChangeText={setBusca} // atualiza busca em tempo real
      />

      {/* 📭 CASO NÃO TENHA RESULTADOS */}
      {receitasFiltradas.length === 0 ? (
        <Text style={[styles.textoVazio, { color: theme.subText }]}>
          Nenhuma receita encontrada 😢
        </Text>
      ) : (

        // 📋 LISTA DE RECEITAS
        <FlatList
          data={receitasFiltradas}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 20, paddingBottom: 20 }}

          renderItem={({ item }) => {

            // Define imagem principal
            const imagemUri =
              item.imagens && item.imagens.length > 0
                ? item.imagens[0]
                : item.imagem || null;

            return (
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                  },
                ]}
              >

                {/* 🖼️ IMAGEM */}
                {imagemUri && (
                  <Image
                    source={{ uri: imagemUri }}
                    style={styles.imagemPreview}
                  />
                )}

                {/* 🏷️ TÍTULO */}
                <Text style={[styles.titulo, { color: theme.text }]}>
                  {item.titulo}
                </Text>

                {/* 🧾 INGREDIENTES */}
                <Text style={[styles.subtitulo, { color: theme.subText }]}>
                  Ingredientes:
                </Text>
                <Text numberOfLines={3} style={{ color: theme.text }}>
                  {item.ingredientes}
                </Text>

                {/* 🍳 MODO DE PREPARO */}
                <Text style={[styles.subtitulo, { color: theme.subText }]}>
                  Modo de preparo:
                </Text>
                <Text numberOfLines={4} style={{ color: theme.text }}>
                  {item.modoPreparo}
                </Text>

                {/* 👉 VER MAIS (DETALHES) */}
                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/receita-detalhes",
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={[styles.verMais, { color: theme.primary }]}>
                    Ver mais
                  </Text>
                </TouchableOpacity>

                {/* 🔘 BOTÕES DE AÇÃO */}
                <View style={styles.botoes}>

                  {/* ✏️ EDITAR */}
                  <TouchableOpacity
                    style={[styles.botao, { backgroundColor: theme.primary }]}
                    onPress={() =>
                      router.push({
                        pathname: "/(tabs)/editar-receita",
                        params: { id: item.id },
                      })
                    }
                  >
                    <Text style={styles.textoBotao}>Editar</Text>
                  </TouchableOpacity>

                  {/* 🗑️ EXCLUIR */}
                  <TouchableOpacity
                    style={[styles.botao, { backgroundColor: theme.danger }]}
                    onPress={() => excluirReceita(item.id)}
                  >
                    <Text style={styles.textoBotao}>Excluir</Text>
                  </TouchableOpacity>

                </View>
              </View>
            );
          }}
        />
      )}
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

  tituloPagina: {
    marginBottom: 10,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "bold",
  },

  busca: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },

  textoVazio: {
    marginTop: 40,
    textAlign: "center",
    fontSize: 16,
  },

  card: {
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    borderWidth: 1,
  },

  imagemPreview: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    marginBottom: 10,
  },

  titulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },

  subtitulo: {
    marginTop: 10,
    fontWeight: "600",
  },

  verMais: {
    marginTop: 10,
    fontWeight: "600",
  },

  botoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },

  botao: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },

  textoBotao: {
    fontWeight: "600",
    color: "#fff",
  },
});