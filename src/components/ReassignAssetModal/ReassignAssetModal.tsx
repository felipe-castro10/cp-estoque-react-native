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

import { ChevronDown, MapPin, User, X } from "lucide-react-native";

import { api } from "../../services/api";

import type { IEmployee } from "../../@types/employee";
import type { ICenter } from "../../@types/center";

import { CardEmployeesModal } from "../CardEmployeesModal/CardEmployeesModal";
import { CardCentersModal } from "../CardCentersModal/CardCentersModal";

import { useThemeContext } from "../../contexts/ThemeContext";

interface ReassignAssetModalProps {
  visible: boolean;
  onClose: () => void;
  itemId: string;
  onSuccess: () => void;
}

export function ReassignAssetModal({
  visible,
  onClose,
  itemId,
  onSuccess,
}: ReassignAssetModalProps) {
  const [observation, setObservation] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<IEmployee>();

  const [selectedCenter, setSelectedCenter] = useState<ICenter | null>(null);

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);

  const [isCenterModalOpen, setIsCenterModalOpen] = useState(false);

  const { theme } = useThemeContext();

  function resetForm() {
    setObservation("");
    setSelectedCenter(null);
    setSelectedEmployee(undefined);
    setIsEmployeeModalOpen(false);
    setIsCenterModalOpen(false);
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    resetForm();
    onClose();
  }

  async function handleReassign() {
    try {
      if (!selectedCenter) {
        Alert.alert("Atenção", "Selecione o novo centro.");
        return;
      }

      if (!selectedEmployee) {
        Alert.alert("Atenção", "Selecione o novo responsável.");
        return;
      }

      setIsLoading(true);

      const payload = {
        itemId,
        status: "FOUND",
        observation,
        newCostCenterId: selectedCenter.id,
        newResponsibleId: selectedEmployee.id,
      };

      console.log("Enviando para o backend:", payload);

      await api.patch("/inventory-items/audit", payload);

      Alert.alert("Sucesso", "Ativo reatribuído com sucesso!");

      resetForm();

      onSuccess();

      onClose();
    } catch (error: any) {
      console.error("Erro ao reatribuir ativo:", error.response?.data ?? error);

      Alert.alert(
        "Erro",
        error.response?.data?.message ?? "Erro ao salvar reatribuição.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-end bg-black/60">
        <View
          className="max-h-[92%] rounded-t-[30px] p-6"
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
                Reatribuir Ativo
              </Text>

              <Text
                className="mt-1 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Escolha o novo responsável e centro.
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

          {/* FORMULÁRIO */}

          <View>
            {/* CENTRO */}

            <View className="mb-5">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Novo Centro
              </Text>

              <Pressable
                onPress={() => setIsCenterModalOpen(true)}
                className="flex-row items-center rounded-xl border px-4 py-4"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                }}
              >
                <MapPin size={20} color={theme.COLORS.TEXT_SECONDARY} />

                <Text
                  numberOfLines={1}
                  className="ml-3 flex-1 text-base"
                  style={{
                    color: selectedCenter
                      ? theme.COLORS.TEXT_PRIMARY
                      : theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  {selectedCenter?.center ?? "Clique para selecionar..."}
                </Text>

                <ChevronDown size={20} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>
            </View>

            {/* RESPONSÁVEL */}

            <View className="mb-5">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Novo Responsável
              </Text>

              <Pressable
                onPress={() => setIsEmployeeModalOpen(true)}
                className="flex-row items-center rounded-xl border px-4 py-4"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                }}
              >
                <User size={20} color={theme.COLORS.TEXT_SECONDARY} />

                <Text
                  numberOfLines={1}
                  className="ml-3 flex-1 text-base"
                  style={{
                    color: selectedEmployee
                      ? theme.COLORS.TEXT_PRIMARY
                      : theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  {selectedEmployee?.name ?? "Clique para selecionar..."}
                </Text>

                <ChevronDown size={20} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>
            </View>

            {/* OBSERVAÇÃO */}

            <View className="mb-6">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Observação
              </Text>

              <TextInput
                value={observation}
                onChangeText={setObservation}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder="Digite uma observação, se necessário..."
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="min-h-[120px] rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>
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

              {/* CONFIRMAR */}

              <Pressable
                onPress={handleReassign}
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
                      Salvando...
                    </Text>
                  </View>
                ) : (
                  <Text className="font-bold text-white">Confirmar</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* MODAL DE FUNCIONÁRIO */}

      <CardEmployeesModal
        visible={isEmployeeModalOpen}
        onClose={() => setIsEmployeeModalOpen(false)}
        onSelect={(employee) => {
          setSelectedEmployee(employee);
        }}
      />

      {/* MODAL DE CENTRO */}

      <CardCentersModal
        visible={isCenterModalOpen}
        onClose={() => setIsCenterModalOpen(false)}
        onSelect={(center) => {
          setSelectedCenter(center);
        }}
      />
    </Modal>
  );
}
