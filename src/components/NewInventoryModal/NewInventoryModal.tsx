import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { CheckCircle2, RefreshCw, X } from "lucide-react-native";

import { api } from "../../services/api";
import { useThemeContext } from "../../contexts/ThemeContext";

interface NewInventoryModalProps {
  visible: boolean;
  onClose: () => void;
  onCampaignCreated: () => void;
}

export function NewInventoryModal({
  visible,
  onClose,
  onCampaignCreated,
}: NewInventoryModalProps) {
  const [name, setName] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const { theme } = useThemeContext();

  async function handleCreateCampaign() {
    if (!name.trim()) {
      Alert.alert("Atenção", "O nome da campanha é obrigatório.");

      return;
    }

    try {
      setIsLoading(true);

      await api.post("/inventory-campaigns", {
        name,
      });

      setName("");

      onClose();

      Alert.alert("Sucesso", "Campanha iniciada com sucesso!");

      await onCampaignCreated();
    } catch (error: any) {
      console.error("Erro ao iniciar campanha:", error.response?.data ?? error);

      if (error.response?.status === 400) {
        Alert.alert("Atenção", "Existe um inventário em aberto.");
      } else {
        Alert.alert(
          "Erro",
          error.response?.data?.message ?? "Erro ao iniciar campanha.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    setName("");
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      {/* OVERLAY */}

      <View className="flex-1 justify-end bg-black/60">
        {/* CONTAINER */}

        <View
          className="rounded-t-[30px] p-6"
          style={{
            backgroundColor: theme.COLORS.BACKGROUND,
          }}
        >
          {/* HEADER */}

          <View
            className="mb-6 flex-row items-center justify-between border-b pb-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <View className="flex-1">
              <Text
                className="text-xl font-bold"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              >
                Iniciar Nova Campanha
              </Text>

              <Text
                className="mt-1 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Crie uma nova campanha de inventário.
              </Text>
            </View>

            <Pressable
              onPress={handleClose}
              disabled={isLoading}
              className="ml-3 h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: theme.COLORS.SURFACE,
              }}
            >
              <X size={20} color={theme.COLORS.TEXT_SECONDARY} />
            </Pressable>
          </View>

          {/* ÍCONE */}

          <View className="mb-6 items-center">
            <View
              className="h-20 w-20 items-center justify-center rounded-full"
              style={{
                backgroundColor: "rgba(52, 152, 219, 0.10)",
              }}
            >
              {isLoading ? (
                <ActivityIndicator size="large" color={theme.COLORS.BLUE_200} />
              ) : (
                <RefreshCw size={38} color={theme.COLORS.BLUE_200} />
              )}
            </View>
          </View>

          {/* CAMPO */}

          <View className="mb-6">
            <Text
              className="mb-2 text-sm font-medium"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Nome ou referência do inventário
            </Text>

            <TextInput
              value={name}
              onChangeText={setName}
              editable={!isLoading}
              placeholder="Ex: Inventário Geral - Q3 2026"
              placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
              className="rounded-xl border px-4 py-4 text-base"
              style={{
                backgroundColor: theme.COLORS.SURFACE,
                borderColor: theme.COLORS.BORDER,
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            />
          </View>

          {/* FOOTER */}

          <View
            className="border-t pt-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <View className="flex-row gap-3">
              {/* CANCELAR */}

              <Pressable
                onPress={handleClose}
                disabled={isLoading}
                className="flex-1 items-center justify-center rounded-xl border py-4"
                style={{
                  borderColor: theme.COLORS.BORDER,
                  opacity: isLoading ? 0.5 : 1,
                }}
              >
                <Text
                  className="font-bold"
                  style={{
                    color: theme.COLORS.TEXT_PRIMARY,
                  }}
                >
                  Cancelar
                </Text>
              </Pressable>

              {/* INICIAR */}

              <Pressable
                onPress={handleCreateCampaign}
                disabled={isLoading}
                className="flex-1 items-center justify-center rounded-xl py-4"
                style={{
                  backgroundColor: isLoading
                    ? "rgba(52, 152, 219, 0.5)"
                    : theme.COLORS.BLUE_200,
                }}
              >
                {isLoading ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="#ffffff" />

                    <Text className="ml-2 font-bold text-white">
                      Iniciando...
                    </Text>
                  </View>
                ) : (
                  <Text className="font-bold text-white">
                    Iniciar Inventário
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
