import { useState } from "react";

import { ActivityIndicator, Modal, Pressable, Text, View } from "react-native";

import { AlertCircle, CheckCircle2, RefreshCw, X } from "lucide-react-native";

import { api } from "../../services/api";
import { useThemeContext } from "../../contexts/ThemeContext";

interface SyncEmployeesModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type SyncStatus = "idle" | "loading" | "success" | "error";

export function SyncEmployeesModal({
  visible,
  onClose,
  onSuccess,
}: SyncEmployeesModalProps) {
  const [status, setStatus] = useState<SyncStatus>("idle");

  const [message, setMessage] = useState("");

  const { theme } = useThemeContext();

  function handleCloseModal() {
    if (status === "loading") {
      return;
    }

    setStatus("idle");
    setMessage("");

    onClose();
  }

  async function handleStartSync() {
    try {
      setStatus("loading");

      setMessage("Sincronizando colaboradores com a API externa...");

      const response = await api.post("/employees/sync");

      setStatus("success");

      setMessage(
        response.data.message ?? "Sincronização concluída com sucesso!",
      );

      onSuccess?.();
    } catch (error: any) {
      setStatus("error");

      const errorMessage =
        error.response?.data?.message ??
        "Ocorreu um erro interno ao sincronizar os colaboradores.";

      setMessage(errorMessage);
    }
  }

  function renderIcon() {
    if (status === "loading") {
      return (
        <View
          className="h-20 w-20 items-center justify-center rounded-full"
          style={{
            backgroundColor: "rgba(52, 152, 219, 0.10)",
          }}
        >
          <ActivityIndicator size="large" color={theme.COLORS.BLUE_200} />
        </View>
      );
    }

    if (status === "success") {
      return (
        <View
          className="h-20 w-20 items-center justify-center rounded-full"
          style={{
            backgroundColor: "rgba(46, 204, 113, 0.10)",
          }}
        >
          <CheckCircle2 size={48} color={theme.COLORS.GREEN_200} />
        </View>
      );
    }

    if (status === "error") {
      return (
        <View
          className="h-20 w-20 items-center justify-center rounded-full"
          style={{
            backgroundColor: "rgba(211, 47, 47, 0.10)",
          }}
        >
          <AlertCircle size={48} color={theme.COLORS.RED_200} />
        </View>
      );
    }

    return (
      <View
        className="h-20 w-20 items-center justify-center rounded-full"
        style={{
          backgroundColor: "rgba(52, 152, 219, 0.10)",
        }}
      >
        <RefreshCw size={44} color={theme.COLORS.BLUE_200} />
      </View>
    );
  }

  function renderTitle() {
    switch (status) {
      case "loading":
        return "Sincronizando...";

      case "success":
        return "Sincronização concluída!";

      case "error":
        return "Falha na sincronização";

      default:
        return "Iniciar sincronização";
    }
  }

  function renderDescription() {
    if (status === "idle") {
      return "Esta ação buscará os dados atualizados da API externa e sincronizará com a base local. Deseja continuar?";
    }

    return message;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCloseModal}
    >
      <View className="flex-1 items-center justify-center bg-black/60 px-5">
        <View
          className="w-full rounded-3xl p-6"
          style={{
            backgroundColor: theme.COLORS.SURFACE,
          }}
        >
          {/* HEADER */}

          <View className="flex-row items-center justify-between">
            <Text
              className="flex-1 text-lg font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              Sincronização de Colaboradores
            </Text>

            <Pressable
              onPress={handleCloseModal}
              disabled={status === "loading"}
              className="ml-3 h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: theme.COLORS.BACKGROUND,
              }}
            >
              <X size={20} color={theme.COLORS.TEXT_SECONDARY} />
            </Pressable>
          </View>

          {/* BODY */}

          <View className="items-center py-8">
            {renderIcon()}

            <Text
              className="mt-6 text-center text-lg font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              {renderTitle()}
            </Text>

            <Text
              className="mt-3 text-center text-sm leading-5"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              {renderDescription()}
            </Text>

            {status === "loading" && (
              <Text
                className="mt-3 text-center text-xs"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Por favor, aguarde até a conclusão.
              </Text>
            )}
          </View>

          {/* FOOTER */}

          <View
            className="border-t pt-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            {status === "idle" && (
              <View className="flex-row gap-3">
                <Pressable
                  onPress={handleCloseModal}
                  className="flex-1 items-center justify-center rounded-xl border py-3.5"
                  style={{
                    borderColor: theme.COLORS.BORDER,
                  }}
                >
                  <Text
                    className="font-semibold"
                    style={{
                      color: theme.COLORS.TEXT_PRIMARY,
                    }}
                  >
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleStartSync}
                  className="flex-1 items-center justify-center rounded-xl py-3.5"
                  style={{
                    backgroundColor: theme.COLORS.BLUE_200,
                  }}
                >
                  <Text className="font-bold text-white">Sincronizar</Text>
                </Pressable>
              </View>
            )}

            {status === "loading" && (
              <Pressable
                disabled
                className="items-center justify-center rounded-xl py-3.5"
                style={{
                  backgroundColor: theme.COLORS.BORDER,
                }}
              >
                <Text
                  className="font-bold"
                  style={{
                    color: theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  Aguarde...
                </Text>
              </Pressable>
            )}

            {(status === "success" || status === "error") && (
              <Pressable
                onPress={handleCloseModal}
                className="items-center justify-center rounded-xl py-3.5"
                style={{
                  backgroundColor:
                    status === "success"
                      ? theme.COLORS.GREEN_200
                      : theme.COLORS.RED_200,
                }}
              >
                <Text className="font-bold text-white">Concluir</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
