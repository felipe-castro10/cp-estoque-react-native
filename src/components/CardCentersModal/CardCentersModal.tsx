import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { Check, MapPin, Search, X } from "lucide-react-native";

import type { ICenter } from "../../@types/center";
import { useCenters } from "../../hooks/useCenters";
import { formatCNPJ } from "../../utils/formatCNPJ";
import { useThemeContext } from "../../contexts/ThemeContext";

interface CardCentersModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect?: (center: ICenter) => void;
}

export function CardCentersModal({
  visible,
  onClose,
  onSelect,
}: CardCentersModalProps) {
  const { data: centers = [], isLoading } = useCenters();

  const [search, setSearch] = useState("");

  const [selectedCenter, setSelectedCenter] = useState<ICenter | null>(null);

  const { theme } = useThemeContext();

  const filteredCenters = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    if (!normalizedSearch) {
      return centers;
    }

    return centers.filter(
      (center) =>
        center.legalName.toLowerCase().includes(normalizedSearch) ||
        center.bpId.includes(search) ||
        center.cnpj.includes(search),
    );
  }, [centers, search]);

  function handleClose() {
    setSearch("");
    setSelectedCenter(null);
    onClose();
  }

  function handleConfirm() {
    if (!selectedCenter) {
      return;
    }

    onSelect?.(selectedCenter);

    handleClose();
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
          className="max-h-[90%] rounded-t-[28px]"
          style={{
            backgroundColor: theme.COLORS.BACKGROUND,
          }}
        >
          <View
            className="border-b px-5 py-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text
                  className="text-xl font-bold"
                  style={{
                    color: theme.COLORS.TEXT_PRIMARY,
                  }}
                >
                  Selecione um centro
                </Text>

                <Text
                  className="mt-1 text-sm"
                  style={{
                    color: theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  Escolha onde o ativo ficará localizado
                </Text>
              </View>

              <Pressable
                onPress={handleClose}
                className="ml-3 h-10 w-10 items-center justify-center rounded-full"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                }}
              >
                <X size={21} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>
            </View>

            <View
              className="mt-4 flex-row items-center rounded-full border px-4"
              style={{
                backgroundColor: theme.COLORS.SURFACE,
                borderColor: theme.COLORS.BORDER,
              }}
            >
              <Search size={19} color={theme.COLORS.TEXT_SECONDARY} />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar por nome, BP ou CNPJ..."
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="ml-2 flex-1 py-3 text-sm"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>
          </View>

          {isLoading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator size="large" color={theme.COLORS.BLUE_200} />

              <Text
                className="mt-3 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Carregando centros...
              </Text>
            </View>
          ) : filteredCenters.length === 0 ? (
            <View className="items-center justify-center px-6 py-16">
              <Text
                className="text-center"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Nenhum centro encontrado.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredCenters}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: 20,
              }}
              renderItem={({ item }) => {
                const selected = selectedCenter?.id === item.id;

                return (
                  <Pressable
                    onPress={() => setSelectedCenter(item)}
                    className="mb-3 rounded-2xl border-2 p-4"
                    style={{
                      backgroundColor: theme.COLORS.SURFACE,
                      borderColor: selected
                        ? theme.COLORS.BLUE_200
                        : theme.COLORS.BORDER,
                    }}
                  >
                    <View className="flex-row items-start">
                      <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                        <MapPin size={25} color={theme.COLORS.BLUE_200} />
                      </View>

                      <View className="ml-3 flex-1">
                        <View className="flex-row items-start justify-between">
                          <Text
                            numberOfLines={2}
                            className="flex-1 text-base font-bold"
                            style={{
                              color: theme.COLORS.TEXT_PRIMARY,
                            }}
                          >
                            {item.legalName}
                          </Text>

                          {selected && (
                            <View
                              className="ml-2 h-6 w-6 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: theme.COLORS.BLUE_200,
                              }}
                            >
                              <Check size={15} color="#ffffff" />
                            </View>
                          )}
                        </View>

                        <Text
                          className="mt-1 text-sm"
                          style={{
                            color: theme.COLORS.TEXT_SECONDARY,
                          }}
                        >
                          {item.city || "Cidade não cadastrada"}
                        </Text>

                        <View className="mt-3 flex-row flex-wrap">
                          <View className="mr-2 rounded-md border border-blue-200 bg-blue-50 px-2 py-1">
                            <Text className="text-xs font-medium text-blue-600">
                              BP: {item.bpId}
                            </Text>
                          </View>

                          <View className="rounded-md border border-purple-200 bg-purple-50 px-2 py-1">
                            <Text className="text-xs font-medium text-purple-600">
                              {formatCNPJ(item.cnpj)}
                            </Text>
                          </View>
                        </View>

                        <Text
                          className="mt-2 text-xs"
                          style={{
                            color: theme.COLORS.TEXT_SECONDARY,
                          }}
                        >
                          {item.address}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              }}
            />
          )}

          <View
            className="border-t px-5 py-4"
            style={{
              backgroundColor: theme.COLORS.SURFACE,
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <Pressable
              onPress={handleConfirm}
              disabled={!selectedCenter}
              className="items-center justify-center rounded-xl py-4"
              style={{
                backgroundColor: selectedCenter
                  ? theme.COLORS.GREEN_200
                  : theme.COLORS.BORDER,
              }}
            >
              <Text
                className="font-bold"
                style={{
                  color: selectedCenter
                    ? "#ffffff"
                    : theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Atribuir centro
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
