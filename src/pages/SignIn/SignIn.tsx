import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { SvgUri } from "react-native-svg";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
} from "lucide-react-native";

import { api } from "../../services/api";
const logoAsset = Image.resolveAssetSource(
  require("../../../assets/logo.svg"),
).uri;
const bgImage = require("../../../assets/background.jpeg");
import { useAuth } from "../../contexts/AuthContext";

export function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { signIn } = useAuth();

  // Estados de Interface
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert("Atenção", "Preencha e-mail e senha para continuar.");
      return;
    }

    try {
      setIsLoggingIn(true);

      const response = await api.post("/sessions", {
        email,
        password,
      });

      const token = response.data.accessToken;

      if (!token) {
        throw new Error("Token de autenticação não encontrado.");
      }

      await signIn(token);
    } catch (err: any) {
      console.log("===== ERRO LOGIN =====");
      console.log("Mensagem:", err.message);
      console.log("Status:", err.response?.status);
      console.log("Resposta:", err.response?.data);
      console.log("======================");

      if (err.response?.status === 400) {
        Alert.alert("Erro", "E-mail ou senha inválidos.");
      } else if (err.response?.status === 403) {
        Alert.alert("Aviso", "Por favor, realizar a alteração da senha!");
      } else {
        Alert.alert("Erro", "Não foi possível realizar o login.");
      }
    } finally {
      setIsLoggingIn(false);
    }
  }

  return (
    <KeyboardAwareScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: 40,
      }}
      bottomOffset={80}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* LADO SUPERIOR - IMAGEM DE FUNDO */}
      <View className="h-[38vh] w-full">
        <Image
          source={bgImage}
          className="w-full h-full object-cover"
          resizeMode="cover"
        />
        {/* Overlay escuro opcional sobre a imagem */}
        <View className="absolute inset-0 bg-black/20" />
      </View>

      {/* LADO INFERIOR - FORMULÁRIO (Ocupa o resto da tela com borda arredondada) */}
      <View className="bg-zinc-50 -mt-8 rounded-t-[32px] px-6 pt-10 pb-6 shadow-lg">
        {/* Logo */}
        <View className="items-center mb-8">
          <SvgUri uri={logoAsset} width={192} height={48} />
        </View>

        {/* Título e Subtítulo */}
        <View className="mb-8">
          <View className="flex-row items-center gap-2 mb-2">
            <LogIn size={24} color="#dc2626" />
            <Text className="text-2xl font-bold text-zinc-900">
              Faça seu login
            </Text>
          </View>
          <Text className="text-sm text-zinc-500">
            Entre com suas informações de cadastro.
          </Text>
        </View>

        {/* Campo: E-mail */}
        <View className="mb-4">
          <Text className="text-sm text-zinc-500 mb-1.5 ml-1">E-mail</Text>
          <View
            className={`flex-row items-center bg-white border rounded-xl px-3 h-14 transition-colors ${
              isEmailFocused ? "border-red-600" : "border-zinc-300"
            }`}
          >
            <Mail size={20} color={isEmailFocused ? "#dc2626" : "#71717a"} />
            <TextInput
              className="flex-1 ml-2 text-base text-zinc-900"
              placeholder="Digite seu e-mail"
              placeholderTextColor="#a1a1aa"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              onFocus={() => setIsEmailFocused(true)}
              onBlur={() => setIsEmailFocused(false)}
            />
          </View>
        </View>

        {/* Campo: Senha */}
        <View className="mb-4">
          <Text className="text-sm text-zinc-500 mb-1.5 ml-1">Senha</Text>
          <View
            className={`flex-row items-center bg-white border rounded-xl px-3 h-14 transition-colors ${
              isPasswordFocused ? "border-red-600" : "border-zinc-300"
            }`}
          >
            <Lock size={20} color={isPasswordFocused ? "#dc2626" : "#71717a"} />
            <TextInput
              className="flex-1 ml-2 text-base text-zinc-900"
              placeholder="Digite sua senha"
              placeholderTextColor="#a1a1aa"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              className="p-2"
              activeOpacity={0.7}
            >
              {showPassword ? (
                <EyeOff size={20} color="#71717a" />
              ) : (
                <Eye size={20} color="#71717a" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Linha de Opções: Lembre-me e Esqueci a Senha */}
        <View className="flex-row items-center justify-between mt-2 mb-8">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setRememberMe(!rememberMe)}
            className="flex-row items-center gap-2"
          >
            {rememberMe ? (
              <CheckSquare size={20} color="#dc2626" />
            ) : (
              <Square size={20} color="#a1a1aa" />
            )}
            <Text className="text-sm text-zinc-600">Lembre-me</Text>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7}>
            <Text className="text-sm font-semibold text-red-600">
              Esqueci minha senha
            </Text>
          </TouchableOpacity>
        </View>

        {/* Botão de Entrar */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleSignIn}
          className="bg-red-600 h-14 rounded-xl items-center justify-center mb-6"
        >
          <Text className="text-white text-base font-bold tracking-wide">
            ENTRAR
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
}
