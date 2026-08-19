import { Building2, ChevronRight, UserRoundCog } from "lucide-react-native";

import { Pressable, Text, View } from "react-native";

import { useState } from "react";

import { useThemeContext } from "../../contexts/ThemeContext";
import { SyncEmployeesModal } from "../SyncEmployeesModal/SyncEmployeesModal";
import { SyncCentersModal } from "../SyncCentersModal/SyncCentersModal";

export function CardConfigsContent() {
  const [isEmployeesModalOpen, setIsEmployeesModalOpen] = useState(false);

  const [isCentersModalOpen, setIsCentersModalOpen] = useState(false);

  const { theme } = useThemeContext();

  return (
    <View>
      {/* ========================================================
          TÍTULO
      ======================================================== */}

      <View className="mb-6">
        <Text
          className="text-2xl font-bold"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        >
          Configurações
        </Text>

        <Text
          className="mt-1 text-sm"
          style={{
            color: theme.COLORS.TEXT_SECONDARY,
          }}
        >
          Gerencie as configurações e sincronizações do sistema.
        </Text>
      </View>

      {/* ========================================================
          CARDS
      ======================================================== */}

      <View className="gap-4">
        {/* COLABORADORES */}
        <Pressable
          onPress={() => setIsEmployeesModalOpen(true)}
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: theme.COLORS.SURFACE,
            borderColor: theme.COLORS.BORDER,
          }}
        >
          <View className="flex-row items-center">
            {/* ÍCONE */}
            <View
              className="h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: "rgba(52, 152, 219, 0.10)",
              }}
            >
              <UserRoundCog size={32} color={theme.COLORS.BLUE_200} />
            </View>

            {/* TEXTO */}
            <View className="ml-4 flex-1">
              <Text
                className="text-lg font-bold"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              >
                Sincronizar colaboradores
              </Text>

              <Text
                className="mt-1 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Atualizar os colaboradores da base externa.
              </Text>
            </View>

            {/* SETA */}
            <ChevronRight size={22} color={theme.COLORS.TEXT_SECONDARY} />
          </View>
        </Pressable>

        {/* CENTROS */}
        <Pressable
          onPress={() => setIsCentersModalOpen(true)}
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: theme.COLORS.SURFACE,
            borderColor: theme.COLORS.BORDER,
          }}
        >
          <View className="flex-row items-center">
            {/* ÍCONE */}
            <View
              className="h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: "rgba(52, 152, 219, 0.10)",
              }}
            >
              <Building2 size={32} color={theme.COLORS.BLUE_200} />
            </View>

            {/* TEXTO */}
            <View className="ml-4 flex-1">
              <Text
                className="text-lg font-bold"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              >
                Sincronizar centros
              </Text>

              <Text
                className="mt-1 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Atualizar os centros da base externa.
              </Text>
            </View>

            {/* SETA */}
            <ChevronRight size={22} color={theme.COLORS.TEXT_SECONDARY} />
          </View>
        </Pressable>
      </View>

      {/* ========================================================
          MODAL DE COLABORADORES
      ======================================================== */}

      <SyncEmployeesModal
        visible={isEmployeesModalOpen}
        onClose={() => setIsEmployeesModalOpen(false)}
      />

      {/* ========================================================
          MODAL DE CENTROS
      ======================================================== */}

      <SyncCentersModal
        visible={isCentersModalOpen}
        onClose={() => setIsCentersModalOpen(false)}
      />
    </View>
  );
}
