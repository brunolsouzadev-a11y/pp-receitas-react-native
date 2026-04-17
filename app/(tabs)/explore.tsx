// AsyncStorage → usado para carregar e atualizar receitas
import AsyncStorage from "@react-native-async-storage/async-storage";

// Hooks de navegação e ciclo de foco da tela
import { useFocusEffect, useRouter } from "expo-router";

// Hooks do React
import { useCallback, useState } from "react";

// Componentes do React Native
import {
  FlatList, // lista performática (melhor que map para listas grandes)
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

// Tema (dark/light)
import { useTheme } from "../context/ThemeContext";

// Tipagem da receita
type Receita = {
  id: string;
  titulo: string;
  ingredientes: string;
  modoPreparo: string;
  imagens?: string[];
  imagem?: string;
  favorito?: boolean; // controle de favoritos
};

export default function Explore() {

  // Tema e navegação
  const { darkMode } = useTheme();
  const router = useRouter();

  // 🎨 Cores dinâmicas
  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#ffffff" : "#0f172a",
    subText: darkMode ? "#94a3b8" : "#64748b",
    border: darkMode ? "#334155" : "#e2e8f0",
    primary: "#3b82f6",
  };

  // 📌 Estados principais
  const [receitas, setReceitas] = useState<Receita[]>([]); // lista de receitas
  const [busca, setBusca] = useState(""); // texto da busca

  // 🔄 Executa sempre que a tela entra em foco
  useFocusEffect(
    useCallback(() => {
      carregarReceitas();
    }, [])
  );

  // 📥 Carrega receitas do AsyncStorage
  async function carregarReceitas() {
    try {
      const dados = await AsyncStorage.getItem("receitas");

      if (dados) {
        const lista: Receita[] = JSON.parse(dados);

        // 🧹 Remove receitas de teste automaticamente
        const listaLimpa = lista.filter(
          (r) => r.titulo !== "Teste 1"
        );

        // Se removeu algo, atualiza o storage
        if (lista.length !== listaLimpa.length) {
          await AsyncStorage.setItem("receitas", JSON.stringify(listaLimpa));
          setReceitas(listaLimpa);
        } else {
          setReceitas(lista);
        }
      } else {
        setReceitas([]); // fallback vazio
      }
    } catch (error) {
      console.log("Erro ao carregar receitas:", error);
    }
  }

  // ⭐ Alterna favorito (true/false)
  async function toggleFavorito(id: string) {

    // Atualiza apenas o item clicado
    const novaLista = receitas.map((r) =>
      r.id === id ? { ...r, favorito: !r.favorito } : r
    );

    setReceitas(novaLista);

    // Persiste no AsyncStorage
    await AsyncStorage.setItem("receitas", JSON.stringify(novaLista));
  }

  // 🔍 Filtro em tempo real
  const receitasFiltradas = receitas.filter((r) =>
    r.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* 🔍 CAMPO DE BUSCA */}
      <View style={{ position: "relative" }}>
        <TextInput
          placeholder="🔎 Buscar receita..."
          placeholderTextColor={theme.subText}
          value={busca}
          onChangeText={setBusca} // atualiza busca em tempo real
          style={[
            styles.input,
            {
              backgroundColor: theme.card,
              color: theme.text,
              borderColor: theme.border,
              paddingRight: 40,
            },
          ]}
        />

        {/* ❌ Botão para limpar busca */}
        {busca.length > 0 && (
          <TouchableOpacity
            onPress={() => setBusca("")}
            style={styles.botaoLimpar}
          >
            <Text style={{ fontSize: 16, color: theme.subText }}>
              ✕
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 📋 LISTA DE RECEITAS */}
      <FlatList
        data={receitasFiltradas} // usa lista filtrada
        keyExtractor={(item) => item.id} // chave única
        contentContainerStyle={{ paddingBottom: 20 }}

        renderItem={({ item }) => {

          // Define imagem principal (array ou antiga)
          const imagemPrincipal =
            item.imagens?.[0] || item.imagem || null;

          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: theme.card }]}
              activeOpacity={0.85}

              // Navega para detalhes da receita
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/receita-detalhes",
                  params: { id: item.id },
                })
              }
            >

              {/* 📸 IMAGEM */}
              {imagemPrincipal ? (
                <Image
                  source={{ uri: imagemPrincipal }}
                  style={styles.imagem}
                />
              ) : (
                <View
                  style={[
                    styles.imagemPlaceholder,
                    { backgroundColor: theme.card }
                  ]}
                >
                  <Text style={{ color: theme.subText }}>📷</Text>
                </View>
              )}

              {/* 📄 TEXTO */}
              <View style={{ flex: 1 }}>
                <Text style={[styles.titulo, { color: theme.text }]}>
                  {item.titulo}
                </Text>

                {/* Mostra apenas 3 linhas */}
                <Text
                  style={[styles.descricao, { color: theme.subText }]}
                  numberOfLines={3}
                  ellipsizeMode="tail"
                >
                  {item.ingredientes}
                </Text>
              </View>

              {/* ⭐ FAVORITO */}
              <TouchableOpacity
                onPress={() => toggleFavorito(item.id)}
                style={styles.favorito}
              >
                <Text style={{ fontSize: 20 }}>
                  {item.favorito ? "⭐" : "☆"}
                </Text>
              </TouchableOpacity>

            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

// 🎨 Estilos da tela

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    paddingTop: 50,
  },

  input: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },

  botaoLimpar: {
    position: "absolute",
    right: 12,
    top: 12,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    gap: 12,
  },

  imagem: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },

  imagemPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    fontSize: 16,
    fontWeight: "600",
  },

  descricao: {
    fontSize: 13,
    marginTop: 4,
    minHeight: 54,
  },

  favorito: {
    padding: 6,
  },
});