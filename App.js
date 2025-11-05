// App.js
// Este exemplo funciona com Expo (React Native). Basta substituir seu App.js por este.
// Objetivo: Transformar o template inicial do Expo em uma calculadora simples.

// Importações básicas do React Native e do Expo
import React, { useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  StyleSheet, // "CSS" em React Native
  Text,
  View,
  TouchableOpacity, // Botões clicáveis
  SafeAreaView, // Evita encostar em áreas "notch"/statusbar
} from "react-native";

export default function App() {
  // ---------------- ESTADO (memória da calculadora) ----------------
  // currentValue: valor que aparece no visor (como string para facilitar ponto decimal)
  const [currentValue, setCurrentValue] = useState("0");

  // previousValue: valor anterior guardado quando escolhemos um operador
  const [previousValue, setPreviousValue] = useState(null);

  // operator: operador selecionado ("+", "-", "*", "/") ou null se nenhum
  const [operator, setOperator] = useState(null);

  // overwrite: se true, o próximo dígito digitado substitui o visor (ex.: após pressionar um operador)
  const [overwrite, setOverwrite] = useState(false);

  // ---------------- FUNÇÕES DE AJUDA (lógica da calculadora) ----------------

  // Insere dígitos (0–9)
  const handleDigit = (digit) => {
    // Se precisamos sobrescrever (ex.: após escolher operador), simplesmente começamos do dígito
    if (overwrite) {
      setCurrentValue(String(digit));
      setOverwrite(false);
      return;
    }

    // Evita "0002" — se começa com 0 e não tem ponto, substitui por dígito
    if (currentValue === "0" && digit === 0) return; // mantém "0"
    if (currentValue === "0" && digit !== 0) {
      setCurrentValue(String(digit));
    } else {
      setCurrentValue(currentValue + String(digit));
    }
  };

  // Ponto decimal
  const handleDecimal = () => {
    // Se vamos sobrescrever, começamos com "0."
    if (overwrite) {
      setCurrentValue("0.");
      setOverwrite(false);
      return;
    }
    // Apenas um ponto permitido
    if (!currentValue.includes(".")) {
      setCurrentValue(currentValue + ".");
    }
  };

  // Limpar tudo (reset)
  const handleClear = () => {
    setCurrentValue("0");
    setPreviousValue(null);
    setOperator(null);
    setOverwrite(false);
  };

  // Apagar último caractere
  const handleDelete = () => {
    if (overwrite) {
      // Se estava para sobrescrever, voltar para "0"
      setCurrentValue("0");
      setOverwrite(false);
      return;
    }
    if (currentValue.length <= 1) {
      setCurrentValue("0");
    } else {
      setCurrentValue(currentValue.slice(0, -1));
    }
  };

  // Percentual (converte o valor atual para /100)
  const handlePercent = () => {
    const value = parseFloat(currentValue);
    if (isNaN(value)) return;
    setCurrentValue(String(value / 100));
  };

  // Troca de sinal (+/-)
  const handleToggleSign = () => {
    if (currentValue === "0") return;
    if (currentValue.startsWith("-")) {
      setCurrentValue(currentValue.slice(1));
    } else {
      setCurrentValue("-" + currentValue);
    }
  };

  // Usuário escolhe um operador (+, -, *, /)
  const handleOperator = (nextOperator) => {
    // Se já existe operador e previousValue, e não estamos sobrescrevendo,
    // podemos "encadear" contas (ex.: 2 + 3 + 4)
    if (operator && !overwrite) {
      const result = computeResult();
      setPreviousValue(result);
      setCurrentValue(String(result));
    } else {
      // Guarda o valor atual como previousValue
      setPreviousValue(parseFloat(currentValue));
    }
    setOperator(nextOperator);
    setOverwrite(true); // próximo dígito vai iniciar novo número
  };

  // Executa o cálculo usando previousValue, operator e currentValue
  const computeResult = () => {
    const prev = previousValue;
    const curr = parseFloat(currentValue);

    if (prev === null || operator === null || isNaN(curr)) {
      // Não há o que calcular
      return parseFloat(currentValue);
    }

    let result = prev;

    switch (operator) {
      case "+":
        result = prev + curr;
        break;
      case "-":
        result = prev - curr;
        break;
      case "*":
        result = prev * curr;
        break;
      case "/":
        // Trata divisão por zero
        if (curr === 0) {
          return "Erro"; // mostramos no visor
        }
        result = prev / curr;
        break;
      default:
        break;
    }
    // Arredondamento leve para evitar "1.20000000002"
    const fixed = Number.isFinite(result) ? parseFloat(result.toFixed(10)) : result;
    return fixed;
  };

  // Pressionou "="
  const handleEquals = () => {
    const result = computeResult();

    // Se houve erro (ex.: divisão por zero)
    if (result === "Erro") {
      setCurrentValue("Erro");
      // Após erro, próximo dígito deve sobrescrever
      setPreviousValue(null);
      setOperator(null);
      setOverwrite(true);
      return;
    }

    setCurrentValue(String(result));
    // Após concluir, limpamos operador e previousValue, mas mantemos o valor no visor
    setPreviousValue(null);
    setOperator(null);
    // Próximo dígito deve iniciar novo número
    setOverwrite(true);
  };

  // ---------------- RENDERIZAÇÃO (UI) ----------------
  return (
    <SafeAreaView style={styles.safe}>
      {/* Barra de status do sistema (iOS/Android) */}
      <StatusBar style="auto" />

      {/* Container geral da calculadora */}
      <View style={styles.container}>
        {/* Visor (display) */}
        <View style={styles.display}>
          {/* Mostramos o valor atual. Usamos numberOfLines para evitar quebrar linhas. */}
          <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
            {currentValue}
          </Text>
        </View>

        {/* Grade de botões */}
        <View style={styles.keyboard}>
          {/* Linha 1: C, DEL, %, ÷ */}
          <CalcButton label="C"  type="utility" onPress={handleClear} />
          <CalcButton label="DEL" type="utility" onPress={handleDelete} />
          <CalcButton label="%"  type="utility" onPress={handlePercent} />
          <CalcButton label="÷"  type="operator" onPress={() => handleOperator("/")} />

          {/* Linha 2: 7 8 9 × */}
          <CalcButton label="7" onPress={() => handleDigit(7)} />
          <CalcButton label="8" onPress={() => handleDigit(8)} />
          <CalcButton label="9" onPress={() => handleDigit(9)} />
          <CalcButton label="×" type="operator" onPress={() => handleOperator("*")} />

          {/* Linha 3: 4 5 6 − */}
          <CalcButton label="4" onPress={() => handleDigit(4)} />
          <CalcButton label="5" onPress={() => handleDigit(5)} />
          <CalcButton label="6" onPress={() => handleDigit(6)} />
          <CalcButton label="−" type="operator" onPress={() => handleOperator("-")} />

          {/* Linha 4: 1 2 3 + */}
          <CalcButton label="1" onPress={() => handleDigit(1)} />
          <CalcButton label="2" onPress={() => handleDigit(2)} />
          <CalcButton label="3" onPress={() => handleDigit(3)} />
          <CalcButton label="+" type="operator" onPress={() => handleOperator("+")} />

          {/* Linha 5: ± 0 . = */}
          <CalcButton label="±" onPress={handleToggleSign} />
          <CalcButton label="0" onPress={() => handleDigit(0)} />
          <CalcButton label="." onPress={handleDecimal} />
          <CalcButton label="=" type="equals" onPress={handleEquals} />
        </View>

        {/* Rodapé educativo (opcional) */}
        <Text style={styles.footerNote}>
          Dica: toque em um operador e depois digite o próximo número. Use "DEL" para corrigir.
        </Text>
      </View>
    </SafeAreaView>
  );
}

/**
 * Componente de botão da calculadora.
 * - label: texto do botão (string)
 * - type: muda o estilo (default | operator | equals | utility)
 * - onPress: função a executar quando clicado
 */
function CalcButton({ label, type = "default", onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.key, // estilo base de qualquer tecla
        type === "operator" && styles.keyOperator,
        type === "equals" && styles.keyEquals,
        type === "utility" && styles.keyUtility,
      ]}
      activeOpacity={0.7} // levezinha animação de clique
    >
      <Text
        style={[
          styles.keyText,
          (type === "operator" || type === "equals") && styles.keyTextStrong,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ---------------- ESTILOS (CSS via StyleSheet) ----------------
const styles = StyleSheet.create({
  // Área segura para lidar com notch e statusbar
  safe: {
    flex: 1,
    backgroundColor: "#0f172a", // fundo escuro (slate-900)
  },

  // Container principal da calculadora
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 12, // espaçamento vertical entre blocos
  },

  // Visor da calculadora
  display: {
    flex: 2, // ocupa mais espaço no topo
    backgroundColor: "#111827", // slate-900/800
    borderRadius: 16,
    justifyContent: "flex-end", // alinhar texto ao fundo do visor
    alignItems: "flex-end", // alinhar à direita
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },

  // Texto do visor
  displayText: {
    color: "#e5e7eb", // gray-200
    fontSize: 64,
    fontWeight: "600",
  },

  // Teclado (grade de botões)
  keyboard: {
    flex: 4, // maior área
    flexDirection: "row",
    flexWrap: "wrap", // permite quebrar linha a cada 4 botões
    justifyContent: "space-between",
    gap: 12, // espaçamento entre botões
  },

  // Estilo base de cada tecla
  key: {
    width: "22%", // quatro botões por linha com gap
    aspectRatio: 1, // botões quadrados
    backgroundColor: "#1f2937", // gray-800
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },

  // Variações de cor por tipo de tecla
  keyOperator: {
    backgroundColor: "#2563eb", // azul para operadores
  },
  keyEquals: {
    backgroundColor: "#16a34a", // verde para "="
  },
  keyUtility: {
    backgroundColor: "#374151", // cinza diferente para utilidades (C, DEL, %)
  },

  // Texto do botão
  keyText: {
    color: "#e5e7eb",
    fontSize: 24,
    fontWeight: "500",
  },
  keyTextStrong: {
    color: "#f8fafc",
    fontWeight: "700",
  },

  // Nota de rodapé educativa
  footerNote: {
    textAlign: "center",
    color: "#94a3b8",
    marginTop: 4,
  },
});
