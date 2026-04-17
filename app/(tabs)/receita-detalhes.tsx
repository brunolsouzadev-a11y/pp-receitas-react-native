import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";

type Receita = {
  id: string;
  titulo: string;
  ingredientes: string;
  modoPreparo: string;
  linkVideo?: string;
  imagens?: string[];
  imagem?: string;
};

export default function ReceitaDetalhes() {
  const { darkMode } = useTheme();

  const theme = {
    background: darkMode ? "#0f172a" : "#f8fafc",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "#ffffff" : "#0f172a",
    subText: darkMode ? "#cbd5f5" : "#475569",
    border: darkMode ? "#334155" : "#e2e8f0",
    primary: "#3b82f6",
    danger: "#ef4444",
  };

  const { id } = useLocalSearchParams();
  const receitaId = Array.isArray(id) ? id[0] : id;

  const [receita, setReceita] = useState<Receita | null>(null);

  useEffect(() => {
    carregarReceita();
  }, [receitaId]);

  async function carregarReceita() {
    if (!receitaId) return;

    const dados = await AsyncStorage.getItem("receitas");

    if (!dados) {
      setReceita(null);
      return;
    }

    const lista: Receita[] = JSON.parse(dados);

    const receitaEncontrada = lista.find(
      (r) => String(r.id) === String(receitaId)
    );

    if (!receitaEncontrada) {
      setReceita(null);
      return;
    }

    setReceita(receitaEncontrada);
  }

  // 🔥 FUNÇÃO CORRIGIDA
  function voltarParaReceitas() {
    router.replace("/(tabs)/ver-receitas");
  }

  if (!receita) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: "center" }}>
          Receita não encontrada 😢
        </Text>

        <TouchableOpacity onPress={voltarParaReceitas}>
          <Text
            style={{
              color: theme.primary,
              textAlign: "center",
              marginTop: 10,
            }}
          >
            ⬅ Voltar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const imagens = receita.imagens?.length
    ? receita.imagens
    : receita.imagem
    ? [receita.imagem]
    : [];

  return (
    <ScrollView style={{ backgroundColor: theme.background }}>
      <View style={styles.container}>
        
        <Text style={[styles.titulo, { color: theme.text }]}>
          {receita.titulo}
        </Text>

        {/* 📸 IMAGENS */}
        {imagens.length > 0 && (
          <ScrollView
            key={receita.id}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {imagens.map((img, index) => (
              <Image
                key={index}
                source={{ uri: img }}
                style={styles.imagem}
              />
            ))}
          </ScrollView>
        )}

        {/* 🥗 INGREDIENTES */}
        <Text style={[styles.subtitulo, { color: theme.text }]}>
          Ingredientes
        </Text>
        <Text style={[styles.texto, { color: theme.subText }]}>
          {receita.ingredientes}
        </Text>

        {/* 🍳 MODO DE PREPARO */}
        <Text style={[styles.subtitulo, { color: theme.text }]}>
          Modo de preparo
        </Text>
        <Text style={[styles.texto, { color: theme.subText }]}>
          {receita.modoPreparo}
        </Text>

        {/* 🎥 LINK */}
        {receita.linkVideo && (
          <TouchableOpacity
            onPress={() => Linking.openURL(receita.linkVideo!)}
          >
            <Text style={[styles.link, { color: theme.primary }]}>
              ▶ Assistir vídeo
            </Text>
          </TouchableOpacity>
        )}

        {/* 🔘 BOTÕES */}
        <View style={styles.botoes}>
          <TouchableOpacity
            style={[styles.botao, { backgroundColor: theme.primary }]}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/editar-receita",
                params: { id: receita.id },
              })
            }
          >
            <Text style={styles.botaoTexto}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botao,
              {
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.border,
              },
            ]}
            onPress={voltarParaReceitas}
          >
            <Text style={[styles.botaoTexto, { color: theme.text }]}>
              Voltar
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </ScrollView>
  );
}

// 🎨 Estilos da tela

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },

  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },

  subtitulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
  },

  texto: {
    marginTop: 5,
    lineHeight: 20,
  },

  imagem: {
    width: 220,
    height: 160,
    borderRadius: 12,
    marginRight: 10,
  },

  link: {
    marginTop: 15,
    fontWeight: "bold",
  },

  botoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },

  botao: {
    padding: 12,
    borderRadius: 10,
    width: "48%",
    alignItems: "center",
  },

  botaoTexto: {
    color: "#fff",
    fontWeight: "600",
  },
});