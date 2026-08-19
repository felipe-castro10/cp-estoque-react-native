import { CheckCircle2, MonitorDot, Users, Wrench } from "lucide-react-native";

import { View, Text } from "react-native";

import { api } from "../../services/api";
import { useEffect, useState } from "react";
import { useThemeContext } from "../../contexts/ThemeContext";

type Metrics = {
  total: number;
  available: number;
  inUse: number;
  inMaintenance: number;
};

export function CardGrid() {
  const [metrics, setMetrics] = useState<Metrics>();

  const { theme } = useThemeContext();

  useEffect(() => {
    async function loadMetrics() {
      try {
        const response = await api.get("/assets/metrics");

        setMetrics(response.data.metrics);
      } catch (error) {
        console.error("Erro ao buscar métricas:", error);
      }
    }

    loadMetrics();
  }, []);

  const cards = [
    {
      title: "Total de Ativos",
      value: metrics?.total ?? 0,
      icon: MonitorDot,
      bg: "bg-blue-50",
      color: theme.COLORS.BLUE_200,
    },
    {
      title: "Disponíveis",
      value: metrics?.available ?? 0,
      icon: CheckCircle2,
      bg: "bg-green-50",
      color: theme.COLORS.GREEN_200,
    },
    {
      title: "Em Uso",
      value: metrics?.inUse ?? 0,
      icon: Users,
      bg: "bg-orange-50",
      color: theme.COLORS.ORANGE_200,
    },
    {
      title: "Em Manutenção",
      value: metrics?.inMaintenance ?? 0,
      icon: Wrench,
      bg: "bg-red-50",
      color: theme.COLORS.RED_200,
    },
  ];

  return (
    <View className="mb-7 flex-row flex-wrap justify-between">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <View
            key={card.title}
            className="mb-4 w-[48%] rounded-2xl p-4 shadow-sm"
            style={{
              backgroundColor: theme.COLORS.SURFACE,
            }}
          >
            <View
              className={`mb-4 h-12 w-12 items-center justify-center rounded-xl ${card.bg}`}
            >
              <Icon size={24} color={card.color} />
            </View>

            <Text
              className="text-sm"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              {card.title}
            </Text>

            <Text
              className="mt-1 text-2xl font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              {card.value}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
