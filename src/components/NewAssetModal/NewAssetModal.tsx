import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  Calendar,
  Check,
  ChevronDown,
  ImagePlus,
  MapPin,
  Plus,
  Trash2,
  User,
  X,
} from "lucide-react-native";

import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import type { IEmployee } from "../../@types/employee";
import type { ICenter } from "../../@types/center";

import { api } from "../../services/api";

import { CardEmployeesModal } from "../CardEmployeesModal/CardEmployeesModal";
import { CardCentersModal } from "../CardCentersModal/CardCentersModal";

import { useThemeContext } from "../../contexts/ThemeContext";

interface NewAssetModalProps {
  visible: boolean;
  onClose: () => void;
  onAssetCreated?: () => void | Promise<void>;
}

interface Spec {
  key: string;
  value: string;
}

const STATUS_OPTIONS = [
  {
    value: "available",
    label: "Disponível",
  },
  {
    value: "in_use",
    label: "Em Uso",
  },
  {
    value: "maintenance",
    label: "Em Manutenção",
  },
];

export function NewAssetModal({
  visible,
  onClose,
  onAssetCreated,
}: NewAssetModalProps) {
  const { theme } = useThemeContext();

  // ============================================================
  // CAMPOS DO FORMULÁRIO
  // ============================================================

  const [name, setName] = useState("");
  const [patrimonyTag, setPatrimonyTag] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");

  // ============================================================
  // DATAS
  // ============================================================

  const [purchaseDate, setPurchaseDate] = useState<Date | null>(null);

  const [warrantyExpirationDate, setWarrantyExpirationDate] =
    useState<Date | null>(null);

  const [showPurchaseDatePicker, setShowPurchaseDatePicker] = useState(false);

  const [showWarrantyDatePicker, setShowWarrantyDatePicker] = useState(false);

  // ============================================================
  // STATUS
  // ============================================================

  const [status, setStatus] = useState("available");
  const [showStatusOptions, setShowStatusOptions] = useState(false);

  // ============================================================
  // ESPECIFICAÇÕES
  // ============================================================

  const [specs, setSpecs] = useState<Spec[]>([
    {
      key: "",
      value: "",
    },
  ]);

  // ============================================================
  // IMAGENS
  // ============================================================

  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // ============================================================
  // SUBMIT
  // ============================================================

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ============================================================
  // FUNCIONÁRIO
  // ============================================================

  const [selectedEmployee, setSelectedEmployee] = useState<
    IEmployee | undefined
  >();

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);

  // ============================================================
  // CENTRO
  // ============================================================

  const [selectedCenter, setSelectedCenter] = useState<ICenter | null>(null);

  const [isCenterModalOpen, setIsCenterModalOpen] = useState(false);

  // ============================================================
  // FUNÇÕES AUXILIARES
  // ============================================================

  function formatDate(date: Date | null) {
    if (!date) {
      return "Selecione a data";
    }

    return date.toLocaleDateString("pt-BR");
  }

  function getStatusLabel() {
    const current = STATUS_OPTIONS.find((item) => item.value === status);

    return current?.label ?? "Disponível";
  }

  // ============================================================
  // ESPECIFICAÇÕES
  // ============================================================

  function handleAddSpec() {
    setSpecs((current) => [
      ...current,
      {
        key: "",
        value: "",
      },
    ]);
  }

  function handleRemoveSpec(index: number) {
    setSpecs((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );
  }

  function handleSpecChange(
    index: number,
    field: "key" | "value",
    value: string,
  ) {
    setSpecs((current) =>
      current.map((spec, currentIndex) =>
        currentIndex === index
          ? {
              ...spec,
              [field]: value,
            }
          : spec,
      ),
    );
  }

  // ============================================================
  // IMAGENS
  // ============================================================

  async function handleImageUpload() {
    try {
      setIsUploading(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      for (const asset of result.assets) {
        const formData = new FormData();

        formData.append("file", {
          uri: asset.uri,
          name: asset.fileName ?? `asset-${Date.now()}.jpg`,
          type: asset.mimeType ?? "image/jpeg",
        } as any);

        const response = await api.post("/uploads", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        const uploadedUrl = response.data.url;

        setImages((current) => [...current, uploadedUrl]);
      }
    } catch (error) {
      console.error("Erro ao enviar imagem:", error);

      Alert.alert("Erro", "Não foi possível enviar a imagem.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveImage(uri: string) {
    setImages((current) => current.filter((image) => image !== uri));
  }

  // ============================================================
  // RESET
  // ============================================================

  function resetForm() {
    setName("");
    setPatrimonyTag("");
    setSerialNumber("");
    setBrand("");
    setModel("");

    setPurchaseDate(null);
    setWarrantyExpirationDate(null);

    setStatus("available");
    setShowStatusOptions(false);

    setSpecs([
      {
        key: "",
        value: "",
      },
    ]);

    setImages([]);

    setSelectedEmployee(undefined);
    setSelectedCenter(null);

    setIsEmployeeModalOpen(false);
    setIsCenterModalOpen(false);
  }

  // ============================================================
  // CADASTRO DO ATIVO
  // ============================================================

  async function handleCreateNewAsset() {
    if (!name.trim()) {
      Alert.alert("Atenção", "Informe o nome do ativo.");
      return;
    }

    if (!patrimonyTag.trim()) {
      Alert.alert("Atenção", "Informe a tag de patrimônio.");
      return;
    }

    if (!purchaseDate) {
      Alert.alert("Atenção", "Informe a data de compra.");
      return;
    }

    const formattedSpecs = specs.reduce(
      (acc, currentSpec) => {
        const key = currentSpec.key.trim();

        const value = currentSpec.value.trim();

        if (key && value) {
          acc[key] = value;
        }

        return acc;
      },
      {} as Record<string, string>,
    );

    try {
      setIsSubmitting(true);

      await api.post("/assets", {
        name,
        patrimonyTag,
        serialNumber,
        brand,
        model,
        status,
        locationId: selectedCenter?.id,
        assignedTo: selectedEmployee?.id,
        specs: formattedSpecs,
        images,

        purchaseDate: purchaseDate.toISOString(),

        warrantyExpirationDate: warrantyExpirationDate
          ? warrantyExpirationDate.toISOString()
          : undefined,
      });

      Alert.alert("Sucesso", "Ativo cadastrado com sucesso!");

      resetForm();

      onClose();

      await onAssetCreated?.();
    } catch (error: any) {
      console.error("Erro ao cadastrar ativo:", error.response?.data ?? error);

      Alert.alert(
        "Erro",
        error.response?.data?.message ??
          "Erro inesperado ao cadastrar o ativo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* OVERLAY */}
      <View className="flex-1 justify-end bg-black/50">
        {/* CONTAINER */}
        <View
          className="max-h-[94%] rounded-t-[32px]"
          style={{
            backgroundColor: theme.COLORS.BACKGROUND,
          }}
        >
          {/* ====================================================
              HEADER
          ==================================================== */}

          <View
            className="border-b px-6 py-5"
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
                  Cadastrar novo ativo
                </Text>

                <Text
                  className="mt-1 text-sm"
                  style={{
                    color: theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  Preencha as informações abaixo
                </Text>
              </View>

              <Pressable
                onPress={onClose}
                className="ml-3 h-10 w-10 items-center justify-center rounded-full"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                }}
              >
                <X size={21} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>
            </View>
          </View>

          {/* ====================================================
              FORMULÁRIO
          ==================================================== */}

          <KeyboardAwareScrollView
            contentContainerStyle={{
              padding: 24,
              paddingBottom: 35,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bottomOffset={100}
          >
            {/* NOME */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Nome do ativo
              </Text>

              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Ex: Notebook Lenovo LOQ"
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>

            {/* PATRIMÔNIO */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Tag de patrimônio *
              </Text>

              <TextInput
                value={patrimonyTag}
                onChangeText={setPatrimonyTag}
                placeholder="Ex: TI-005"
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>

            {/* NÚMERO DE SÉRIE */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Número de série
              </Text>

              <TextInput
                value={serialNumber}
                onChangeText={setSerialNumber}
                placeholder="Ex: PF3X9A"
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>

            {/* MARCA */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Marca
              </Text>

              <TextInput
                value={brand}
                onChangeText={setBrand}
                placeholder="Ex: Lenovo"
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>

            {/* MODELO */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Modelo
              </Text>

              <TextInput
                value={model}
                onChangeText={setModel}
                placeholder="Ex: LOQ i5"
                placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                className="rounded-xl border px-4 py-4 text-base"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              />
            </View>

            {/* DATA DE COMPRA */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Data de compra *
              </Text>

              <Pressable
                onPress={() => setShowPurchaseDatePicker(true)}
                className="flex-row items-center justify-between rounded-xl border px-4 py-4"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                }}
              >
                <Text
                  className="text-base"
                  style={{
                    color: purchaseDate
                      ? theme.COLORS.TEXT_PRIMARY
                      : theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  {formatDate(purchaseDate)}
                </Text>

                <Calendar size={20} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>

              {showPurchaseDatePicker && (
                <DateTimePicker
                  value={purchaseDate ?? new Date()}
                  mode="date"
                  display="default"
                  onChange={(_, date) => {
                    setShowPurchaseDatePicker(false);

                    if (date) {
                      setPurchaseDate(date);
                    }
                  }}
                />
              )}
            </View>

            {/* GARANTIA */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Vencimento da garantia
              </Text>

              <Pressable
                onPress={() => setShowWarrantyDatePicker(true)}
                className="flex-row items-center justify-between rounded-xl border px-4 py-4"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                }}
              >
                <Text
                  className="text-base"
                  style={{
                    color: warrantyExpirationDate
                      ? theme.COLORS.TEXT_PRIMARY
                      : theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  {formatDate(warrantyExpirationDate)}
                </Text>

                <Calendar size={20} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>

              {showWarrantyDatePicker && (
                <DateTimePicker
                  value={warrantyExpirationDate ?? new Date()}
                  mode="date"
                  display="default"
                  onChange={(_, date) => {
                    setShowWarrantyDatePicker(false);

                    if (date) {
                      setWarrantyExpirationDate(date);
                    }
                  }}
                />
              )}
            </View>

            {/* STATUS */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Status inicial
              </Text>

              <Pressable
                onPress={() => setShowStatusOptions((current) => !current)}
                className="flex-row items-center justify-between rounded-xl border px-4 py-4"
                style={{
                  backgroundColor: theme.COLORS.SURFACE,
                  borderColor: theme.COLORS.BORDER,
                }}
              >
                <Text
                  className="text-base"
                  style={{
                    color: theme.COLORS.TEXT_PRIMARY,
                  }}
                >
                  {getStatusLabel()}
                </Text>

                <ChevronDown size={20} color={theme.COLORS.TEXT_SECONDARY} />
              </Pressable>

              {showStatusOptions && (
                <View
                  className="mt-2 overflow-hidden rounded-xl border"
                  style={{
                    backgroundColor: theme.COLORS.SURFACE,
                    borderColor: theme.COLORS.BORDER,
                  }}
                >
                  {STATUS_OPTIONS.map((option) => {
                    const selected = option.value === status;

                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => {
                          setStatus(option.value);

                          setShowStatusOptions(false);
                        }}
                        className="flex-row items-center justify-between border-b px-4 py-4"
                        style={{
                          borderColor: theme.COLORS.BORDER,
                        }}
                      >
                        <Text
                          className="text-base"
                          style={{
                            color: theme.COLORS.TEXT_PRIMARY,
                          }}
                        >
                          {option.label}
                        </Text>

                        {selected && (
                          <Check size={18} color={theme.COLORS.BLUE_200} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* RESPONSÁVEL */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Responsável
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

            {/* CENTRO */}
            <View className="mb-4">
              <Text
                className="mb-2 text-sm font-medium"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Centro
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

            {/* ESPECIFICAÇÕES */}
            <View
              className="mb-5 border-t border-dashed pt-5"
              style={{
                borderColor: theme.COLORS.BORDER,
              }}
            >
              <View className="mb-4">
                <Text
                  className="text-base font-bold"
                  style={{
                    color: theme.COLORS.TEXT_PRIMARY,
                  }}
                >
                  Especificações técnicas
                </Text>

                <Text
                  className="mt-1 text-xs"
                  style={{
                    color: theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  Opcional
                </Text>
              </View>

              {specs.map((spec, index) => (
                <View key={index} className="mb-3">
                  <View className="flex-row items-center">
                    <TextInput
                      value={spec.key}
                      onChangeText={(value) =>
                        handleSpecChange(index, "key", value)
                      }
                      placeholder="Propriedade"
                      placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                      className="mr-2 flex-1 rounded-xl border px-4 py-3 text-sm"
                      style={{
                        backgroundColor: theme.COLORS.SURFACE,
                        borderColor: theme.COLORS.BORDER,
                        color: theme.COLORS.TEXT_PRIMARY,
                      }}
                    />

                    <TextInput
                      value={spec.value}
                      onChangeText={(value) =>
                        handleSpecChange(index, "value", value)
                      }
                      placeholder="Valor"
                      placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
                      className="mr-2 flex-1 rounded-xl border px-4 py-3 text-sm"
                      style={{
                        backgroundColor: theme.COLORS.SURFACE,
                        borderColor: theme.COLORS.BORDER,
                        color: theme.COLORS.TEXT_PRIMARY,
                      }}
                    />

                    <Pressable
                      onPress={() =>
                        specs.length === 1 && index === 0
                          ? handleAddSpec()
                          : handleRemoveSpec(index)
                      }
                      className="h-11 w-11 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor:
                          specs.length === 1 && index === 0
                            ? "rgba(46, 204, 113, 0.1)"
                            : "rgba(231, 76, 60, 0.1)",
                      }}
                    >
                      {specs.length === 1 && index === 0 ? (
                        <Plus size={20} color={theme.COLORS.GREEN_200} />
                      ) : (
                        <Trash2 size={18} color={theme.COLORS.RED_200} />
                      )}
                    </Pressable>
                  </View>
                </View>
              ))}

              {specs.length > 1 && (
                <Pressable
                  onPress={handleAddSpec}
                  className="flex-row items-center self-start"
                >
                  <Plus size={16} color={theme.COLORS.BLUE_200} />

                  <Text
                    className="ml-2 font-semibold"
                    style={{
                      color: theme.COLORS.BLUE_200,
                    }}
                  >
                    Adicionar outra propriedade
                  </Text>
                </Pressable>
              )}
            </View>

            {/* FOTOS */}
            <View
              className="mb-5 border-t border-dashed pt-5"
              style={{
                borderColor: theme.COLORS.BORDER,
              }}
            >
              <Text
                className="text-base font-bold"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              >
                Fotos do ativo
              </Text>

              <Pressable
                disabled={isUploading}
                onPress={handleImageUpload}
                className="mt-4 flex-row items-center justify-center rounded-xl py-4"
                style={{
                  backgroundColor: isUploading
                    ? "rgba(46, 204, 113, 0.5)"
                    : theme.COLORS.GREEN_200,
                }}
              >
                <ImagePlus size={20} color="#ffffff" />

                <Text className="ml-2 font-bold text-white">
                  {isUploading ? "Enviando..." : "Escolher fotos"}
                </Text>
              </Pressable>

              {images.length > 0 && (
                <View className="mt-4 flex-row flex-wrap">
                  {images.map((uri) => (
                    <View key={uri} className="relative mb-3 mr-3">
                      <Image
                        source={{
                          uri,
                        }}
                        className="h-20 w-20 rounded-xl"
                      />

                      <Pressable
                        onPress={() => handleRemoveImage(uri)}
                        className="absolute -right-2 -top-2 h-6 w-6 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: theme.COLORS.RED_200,
                        }}
                      >
                        <X size={14} color="#ffffff" />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </KeyboardAwareScrollView>

          {/* ====================================================
              FOOTER
          ==================================================== */}

          <View
            className="border-t px-6 py-4"
            style={{
              backgroundColor: theme.COLORS.SURFACE,
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <View className="flex-row gap-3">
              <Pressable
                onPress={onClose}
                disabled={isSubmitting}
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

              <Pressable
                onPress={handleCreateNewAsset}
                disabled={isSubmitting}
                className="flex-1 items-center justify-center rounded-xl py-4"
                style={{
                  backgroundColor: isSubmitting
                    ? "rgba(52, 152, 219, 0.5)"
                    : theme.COLORS.BLUE_200,
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text className="font-bold text-white">Cadastrar</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* ========================================================
          MODAL DE FUNCIONÁRIO
      ======================================================== */}

      <CardEmployeesModal
        visible={isEmployeeModalOpen}
        onClose={() => setIsEmployeeModalOpen(false)}
        onSelect={(employee) => {
          setSelectedEmployee(employee);
        }}
      />

      {/* ========================================================
          MODAL DE CENTRO
      ======================================================== */}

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
