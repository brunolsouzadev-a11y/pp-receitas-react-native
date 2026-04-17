// AsyncStorage → usado para buscar receitas salvas
import AsyncStorage from "@react-native-async-storage/async-storage";

// Hooks de navegação e foco da tela
import { useFocusEffect, useRouter } from "expo-router";

// Hooks do React
import { useCallback, useState } from "react";

// Componentes do React Native
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
};

export default function HomeScreen() {

  // Navegação
  const router = useRouter();

  // Tema
  const { darkMode } = useTheme();

  // 🎨 Cores dinâmicas
  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#ffffff" : "#0f172a",
    subText: darkMode ? "#94a3b8" : "#64748b",
    border: darkMode ? "#334155" : "#e2e8f0",
    primary: "#3b82f6",
  };

  // 📌 Estado da última receita criada
  const [ultimaReceita, setUltimaReceita] = useState<Receita | null>(null);

  // 🔄 Atualiza sempre que a tela entra em foco
  useFocusEffect(
    useCallback(() => {
      carregarUltimaReceita();
    }, [])
  );

  // 📥 Busca a última receita salva
  async function carregarUltimaReceita() {

    const dados = await AsyncStorage.getItem("receitas");

    // Se não houver dados
    if (!dados) {
      setUltimaReceita(null);
      return;
    }

    const lista: Receita[] = JSON.parse(dados);

    // Se lista vazia
    if (lista.length === 0) {
      setUltimaReceita(null);
      return;
    }

    // 🔥 Pega a última receita adicionada
    setUltimaReceita(lista[lista.length - 1]);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* 🧾 HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          Livro de Sabores
        </Text>

        <Text style={[styles.subtitle, { color: theme.subText }]}>
          Seu caderno de receitas digital
        </Text>
      </View>

      {/* ➕ BOTÃO ADICIONAR RECEITA */}
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.card }]}
        onPress={() => router.push("/(tabs)/adicionar")} // navega para tela de criação
      >
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Adicionar Receita
        </Text>

        <Text style={{ color: theme.subText }}>
          Criar nova memória
        </Text>
      </TouchableOpacity>

      {/* 📖 BOTÃO VER RECEITAS */}
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.card }]}
        onPress={() => router.push("/(tabs)/ver-receitas")} // navega para lista
      >
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Ver Receitas
        </Text>

        <Text style={{ color: theme.subText }}>
          Folhear seu caderno
        </Text>
      </TouchableOpacity>

      {/* 🕒 ÚLTIMA RECEITA */}
      <View style={styles.lastRecipe}>
        <Text style={[styles.lastTitle, { color: theme.subText }]}>
          Última Receita
        </Text>

        {/* Se existir receita */}
        {ultimaReceita ? (
          <TouchableOpacity
            style={[styles.lastCard, { backgroundColor: theme.card }]}

            // Navega para detalhes da receita
            onPress={() =>
              router.push({
                pathname: "/(tabs)/receita-detalhes",
                params: { id: ultimaReceita.id },
              })
            }
          >

            {/* 📸 Imagem (se existir) */}
            {(ultimaReceita.imagens?.[0] || ultimaReceita.imagem) && (
              <Image
                source={{
                  uri:
                    ultimaReceita.imagens?.[0] ||
                    ultimaReceita.imagem,
                }}
                style={styles.imagem}
              />
            )}

            {/* 📄 Título */}
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {ultimaReceita.titulo}
            </Text>

            {/* 📄 Prévia dos ingredientes */}
            <Text style={{ color: theme.subText }}>
              {ultimaReceita.ingredientes.slice(0, 60)}...
            </Text>

          </TouchableOpacity>
        ) : (

          // Caso não tenha nenhuma receita
          <View style={[styles.lastCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Nenhuma receita ainda
            </Text>

            <Text style={{ color: theme.subText }}>
              Adicione sua primeira receita
            </Text>
          </View>
        )}
      </View>

    </View>
  );
}


// 🎨 Estilos da tela

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },

  header: {
    marginBottom: 40,
    alignItems: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
  },

  subtitle: {
    marginTop: 8,
  },

  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#00000010",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },

  lastRecipe: {
    marginTop: 30,
  },

  lastTitle: {
    marginBottom: 10,
  },

  lastCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#00000010",
  },

  imagem: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    marginBottom: 10,
  },

});