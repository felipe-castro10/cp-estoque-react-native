import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SvgUri } from "react-native-svg";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Square,
} from "lucide-react-native";

import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useThemeContext } from "../../contexts/ThemeContext";

const logoAsset = Image.resolveAssetSource(
  require("../../../assets/logo.svg"),
).uri;

const bgImage = require("../../../assets/background.jpeg");

export function SignIn() {
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);

  const { signIn } = useAuth();

  const { themeName, theme } = useThemeContext();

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
      style={{
        backgroundColor: theme.COLORS.BACKGROUND,
      }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: 40,
      }}
      bottomOffset={80}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View className="h-[38vh] w-full">
        <Image source={bgImage} className="h-full w-full" resizeMode="cover" />

        <View className="absolute inset-0 bg-black/20" />
      </View>

      <View
        className="-mt-8 rounded-t-[32px] px-6 pt-10 pb-6"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
        }}
      >
        <View className="mb-8 items-center">
          <SvgUri uri={logoAsset} width={192} height={48} />
        </View>

        <View className="mb-8">
          <View className="mb-2 flex-row items-center gap-2">
            <LogIn size={24} color={theme.COLORS.RED_200} />

            <Text
              className="text-2xl font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              Faça seu login
            </Text>
          </View>

          <Text
            className="text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Entre com suas informações de cadastro.
          </Text>
        </View>

        {/* E-MAIL */}
        <View className="mb-4">
          <Text
            className="mb-1.5 ml-1 text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            E-mail
          </Text>

          <View
            className="h-14 flex-row items-center rounded-xl border px-3"
            style={{
              backgroundColor: theme.COLORS.SURFACE,
              borderColor: isEmailFocused
                ? theme.COLORS.RED_200
                : theme.COLORS.BORDER,
            }}
          >
            <Mail
              size={20}
              color={
                isEmailFocused
                  ? theme.COLORS.RED_200
                  : theme.COLORS.TEXT_SECONDARY
              }
            />

            <TextInput
              className="ml-2 flex-1 text-base"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
              placeholder="Digite seu e-mail"
              placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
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

        {/* SENHA */}
        <View className="mb-4">
          <Text
            className="mb-1.5 ml-1 text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Senha
          </Text>

          <View
            className="h-14 flex-row items-center rounded-xl border px-3"
            style={{
              backgroundColor: theme.COLORS.SURFACE,
              borderColor: isPasswordFocused
                ? theme.COLORS.RED_200
                : theme.COLORS.BORDER,
            }}
          >
            <Lock
              size={20}
              color={
                isPasswordFocused
                  ? theme.COLORS.RED_200
                  : theme.COLORS.TEXT_SECONDARY
              }
            />

            <TextInput
              className="ml-2 flex-1 text-base"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
              placeholder="Digite sua senha"
              placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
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
                <EyeOff size={20} color={theme.COLORS.TEXT_SECONDARY} />
              ) : (
                <Eye size={20} color={theme.COLORS.TEXT_SECONDARY} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* OPÇÕES */}
        <View className="mt-2 mb-8 flex-row items-center justify-between">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setRememberMe(!rememberMe)}
            className="flex-row items-center gap-2"
          >
            {rememberMe ? (
              <CheckSquare size={20} color={theme.COLORS.RED_200} />
            ) : (
              <Square size={20} color={theme.COLORS.TEXT_SECONDARY} />
            )}

            <Text
              className="text-sm"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Lembre-me
            </Text>
          </TouchableOpacity>

          <TouchableOpacity>
            <Text
              className="text-sm font-semibold"
              style={{
                color: theme.COLORS.RED_200,
              }}
            >
              Esqueci minha senha
            </Text>
          </TouchableOpacity>
        </View>

        {/* ENTRAR */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleSignIn}
          disabled={isLoggingIn}
          className="mb-6 h-14 items-center justify-center rounded-xl"
          style={{
            backgroundColor: isLoggingIn ? "#ef8888" : theme.COLORS.RED_200,
          }}
        >
          {isLoggingIn ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-base font-bold tracking-wide text-white">
              ENTRAR
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
}
