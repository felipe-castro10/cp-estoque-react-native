import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react-native";

import {
  useNavigation,
  useRoute,
  type RouteProp,
} from "@react-navigation/native";

import { SafeAreaView } from "react-native-safe-area-context";

import { api } from "../../services/api";
import type { IAsset } from "../../@types/asset";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";

type AssetDetailsRouteParams = {
  AssetDetails: {
    id: string;
  };
};

type AssetDetailsRouteProp = RouteProp<AssetDetailsRouteParams, "AssetDetails">;

const statusConfig = {
  available: {
    label: "Disponível",
    text: "text-green-600",
    bg: "bg-green-50",
    dot: "#22c55e",
  },
  in_use: {
    label: "Em Uso",
    text: "text-blue-600",
    bg: "bg-blue-50",
    dot: "#3b82f6",
  },
  maintenance: {
    label: "Manutenção",
    text: "text-red-600",
    bg: "bg-red-50",
    dot: "#ef4444",
  },
};

export function AssetDetails() {
  const navigation = useNavigation();
  const route = useRoute<AssetDetailsRouteProp>();

  const { id } = route.params;

  const [asset, setAsset] = useState<IAsset | null>(null);
  const [loading, setLoading] = useState(true);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    async function fetchAssetDetails() {
      try {
        setLoading(true);

        const response = await api.get(`/asset/${id}`);

        const raw = response.data.asset || response.data;

        const formattedAsset: IAsset = {
          id: raw._id.value,
          name: raw.props.name,
          patrimonyTag: raw.props.patrimonyTag,
          serialNumber: raw.props.serialNumber,
          brand: raw.props.brand,
          model: raw.props.model,
          status: raw.props.status,
          specs: raw.props.specs || {},
          purchaseDate: raw.props.purchaseDate,
          warrantyExpirationDate: raw.props.warrantyExpirationDate,
          createdAt: raw.props.createdAt,
          createdBy: raw.props.createdBy,
          images: raw.props.images ?? [],
        };

        setAsset(formattedAsset);
      } catch (error) {
        console.error("Erro ao buscar detalhes do ativo:", error);

        Alert.alert("Erro", "Ativo não encontrado.", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchAssetDetails();
  }, [id, navigation]);

  function formatDate(date?: string) {
    if (!date) {
      return "---";
    }

    return new Date(date).toLocaleDateString("pt-BR");
  }

  function openGallery(index: number) {
    setCurrentImageIndex(index);
    setIsGalleryOpen(true);
  }

  function closeGallery() {
    setIsGalleryOpen(false);
  }

  function previousImage() {
    if (!asset?.images?.length) {
      return;
    }

    setCurrentImageIndex((current) =>
      current === 0 ? asset.images!.length - 1 : current - 1,
    );
  }

  function nextImage() {
    if (!asset?.images?.length) {
      return;
    }

    setCurrentImageIndex((current) =>
      current === asset.images!.length - 1 ? 0 : current + 1,
    );
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <View className="px-4 pt-3">
          <HeaderApp />
        </View>

        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />

          <Text className="mt-4 text-sm text-zinc-500">
            Carregando dados do ativo...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!asset) {
    return null;
  }

  const status =
    statusConfig[asset.status as keyof typeof statusConfig] ??
    statusConfig.available;

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      {/* HEADER FIXO */}
      <View className="px-4 pt-3">
        <HeaderApp />
      </View>

      {/* CONTEÚDO ROLÁVEL */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
      >
        {/* VOLTAR */}
        <Pressable
          onPress={() => navigation.goBack()}
          className="m-4 flex-row items-center self-start"
        >
          <ArrowLeft size={18} color="#71717a" />

          <Text className="ml-2 text-sm font-semibold text-zinc-500">
            Voltar
          </Text>
        </Pressable>

        {/* CARD PRINCIPAL */}
        <View className="rounded-2xl bg-white p-5 shadow-sm">
          {/* ===================================================
              CABEÇALHO
          =================================================== */}

          <View className="border-b border-zinc-200 pb-5">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-2xl font-bold text-zinc-900">
                  {asset.name}
                </Text>

                <Text className="mt-2 text-sm text-zinc-500">
                  Patrimônio:{" "}
                  <Text className="font-bold text-zinc-700">
                    {asset.patrimonyTag}
                  </Text>
                </Text>
              </View>

              <View
                className={`flex-row items-center rounded-full px-3 py-2 ${status.bg}`}
              >
                <View
                  className="mr-2 h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: status.dot,
                  }}
                />

                <Text className={`text-xs font-bold ${status.text}`}>
                  {status.label}
                </Text>
              </View>
            </View>
          </View>

          {/* ===================================================
              INFORMAÇÕES
          =================================================== */}

          <View className="mt-6">
            <View className="mb-4 flex-row">
              <InfoBlock title="Marca" value={asset.brand} />

              <InfoBlock title="Modelo" value={asset.model} className="ml-3" />
            </View>

            <View className="mb-4 flex-row">
              <InfoBlock
                title="Número de Série"
                value={asset.serialNumber}
                mono
              />

              <InfoBlock
                title="Data de Compra"
                value={formatDate(asset.purchaseDate)}
                className="ml-3"
              />
            </View>

            <View className="flex-row">
              <InfoBlock
                title="Garantia"
                value={
                  asset.warrantyExpirationDate
                    ? formatDate(asset.warrantyExpirationDate)
                    : "Sem Garantia"
                }
              />

              <InfoBlock
                title="Registrado em"
                value={formatDate(asset.createdAt)}
                className="ml-3"
              />
            </View>
          </View>

          {/* ===================================================
              ESPECIFICAÇÕES
          =================================================== */}

          {asset.specs && Object.keys(asset.specs).length > 0 && (
            <View className="mt-8 border-t border-dashed border-zinc-200 pt-6">
              <Text className="mb-4 text-lg font-bold text-zinc-900">
                Especificações Técnicas
              </Text>

              {Object.entries(asset.specs).map(([key, value]) => (
                <View
                  key={key}
                  className="mb-3 rounded-xl border border-zinc-200 bg-slate-50 px-4 py-4"
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="flex-1 text-sm font-medium text-zinc-500">
                      {key}
                    </Text>

                    <Text className="ml-4 flex-1 text-right text-sm font-bold text-zinc-900">
                      {String(value)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* ===================================================
              GALERIA
          =================================================== */}

          {asset.images && asset.images.length > 0 && (
            <View className="mt-8 border-t border-zinc-200 pt-6">
              <Text className="mb-4 text-lg font-bold text-zinc-900">
                Galeria de Fotos
              </Text>

              <View className="flex-row flex-wrap">
                {asset.images.map((image, index) => (
                  <Pressable
                    key={`${image}-${index}`}
                    onPress={() => openGallery(index)}
                    className="mb-3 mr-3 overflow-hidden rounded-xl border border-zinc-200"
                  >
                    <Image
                      source={{
                        uri: image,
                      }}
                      className="h-36 w-36"
                      resizeMode="cover"
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* =====================================================
          GALERIA / LIGHTBOX
      ===================================================== */}

      {asset.images && asset.images.length > 0 && (
        <Modal
          visible={isGalleryOpen}
          transparent
          animationType="fade"
          onRequestClose={closeGallery}
        >
          <View className="flex-1 items-center justify-center bg-black/95">
            {/* FECHAR */}
            <Pressable
              onPress={closeGallery}
              className="absolute right-5 top-12 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/15"
            >
              <X size={24} color="#ffffff" />
            </Pressable>

            {/* IMAGEM */}
            <Image
              source={{
                uri: asset.images[currentImageIndex],
              }}
              className="h-[70%] w-[92%]"
              resizeMode="contain"
            />

            {/* CONTADOR */}
            <View className="absolute bottom-8 rounded-full bg-white/15 px-4 py-2">
              <Text className="text-sm font-semibold text-white">
                {currentImageIndex + 1} / {asset.images.length}
              </Text>
            </View>

            {/* ANTERIOR */}
            {asset.images.length > 1 && (
              <Pressable
                onPress={previousImage}
                className="absolute bottom-7 left-5 h-12 w-12 items-center justify-center rounded-full bg-white/15"
              >
                <ChevronLeft size={30} color="#ffffff" />
              </Pressable>
            )}

            {/* PRÓXIMA */}
            {asset.images.length > 1 && (
              <Pressable
                onPress={nextImage}
                className="absolute bottom-7 right-5 h-12 w-12 items-center justify-center rounded-full bg-white/15"
              >
                <ChevronRight size={30} color="#ffffff" />
              </Pressable>
            )}
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

/*
 * =============================================================
 * COMPONENTE AUXILIAR
 * =============================================================
 */

interface InfoBlockProps {
  title: string;
  value?: string;
  className?: string;
  mono?: boolean;
}

function InfoBlock({
  title,
  value,
  className = "",
  mono = false,
}: InfoBlockProps) {
  return (
    <View className={`flex-1 rounded-xl bg-slate-50 p-4 ${className}`}>
      <Text className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {title}
      </Text>

      <Text
        numberOfLines={3}
        className={`mt-2 text-base font-semibold text-zinc-900 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "---"}
      </Text>
    </View>
  );
}
