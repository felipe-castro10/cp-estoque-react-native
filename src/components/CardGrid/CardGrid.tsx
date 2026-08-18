import { CheckCircle2, MonitorDot, Users, Wrench } from "lucide-react-native";

import { View, Text } from "react-native";

import { api } from "../../services/api";
import { useEffect, useState } from "react";

type Metrics = {
  total: number;
  available: number;
  inUse: number;
  inMaintenance: number;
};

export function CardGrid() {
  const [metrics, setMetrics] = useState<Metrics>();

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
      color: "#3498db",
    },
    {
      title: "Disponíveis",
      value: metrics?.available ?? 0,
      icon: CheckCircle2,
      bg: "bg-green-50",
      color: "#2ecc71",
    },
    {
      title: "Em Uso",
      value: metrics?.inUse ?? 0,
      icon: Users,
      bg: "bg-orange-50",
      color: "#f39c12",
    },
    {
      title: "Em Manutenção",
      value: metrics?.inMaintenance ?? 0,
      icon: Wrench,
      bg: "bg-red-50",
      color: "#e74c3c",
    },
  ];

  return (
    <View className="mb-7 flex-row flex-wrap justify-between">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <View
            key={card.title}
            className="mb-4 w-[48%] rounded-2xl bg-white p-4 shadow-sm"
          >
            <View
              className={`mb-4 h-12 w-12 items-center justify-center rounded-xl ${card.bg}`}
            >
              <Icon size={24} color={card.color} />
            </View>

            <Text className="text-sm text-zinc-500">{card.title}</Text>

            <Text className="mt-1 text-2xl font-bold text-zinc-900">
              {card.value}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
