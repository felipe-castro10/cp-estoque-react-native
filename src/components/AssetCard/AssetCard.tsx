import { Edit2, Eye, Laptop, Trash2 } from "lucide-react-native";

import { TouchableOpacity, View, Text } from "react-native";

import type { IAsset } from "../../@types/asset";

interface Props {
  asset: IAsset;
  selected: boolean;
  onToggle: () => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AssetCard({
  asset,
  selected,
  onToggle,
  onView,
  onEdit,
  onDelete,
}: Props) {
  const statusConfig = {
    available: {
      label: "Disponível",
      color: "text-green-600",
      bg: "bg-green-50",
      dot: "#2ecc71",
    },
    in_use: {
      label: "Em Uso",
      color: "text-blue-600",
      bg: "bg-blue-50",
      dot: "#3498db",
    },
    maintenance: {
      label: "Manutenção",
      color: "text-red-600",
      bg: "bg-red-50",
      dot: "#e74c3c",
    },
  };

  const status =
    statusConfig[asset.status as keyof typeof statusConfig] ??
    statusConfig.available;

  return (
    <View className="mb-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <View className="flex-row items-start">
        <TouchableOpacity
          onPress={onToggle}
          className={`mr-3 h-5 w-5 rounded-md border-2 ${
            selected ? "border-red-500 bg-red-500" : "border-zinc-300 bg-white"
          }`}
        />

        <View className="flex-1">
          <View className="flex-row items-center">
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-slate-100">
              <Laptop size={20} color="#374151" />
            </View>

            <View className="flex-1">
              <Text className="text-base font-bold text-zinc-900">
                {asset.name}
              </Text>

              <Text className="mt-1 text-xs text-zinc-500">
                {asset.patrimonyTag}
              </Text>
            </View>
          </View>

          <Text className="mt-4 text-xs text-zinc-500">
            Cadastrado em:{" "}
            <Text className="font-semibold text-zinc-600">
              {new Date(asset.createdAt).toLocaleDateString("pt-BR")}
            </Text>
          </Text>

          <View className="mt-4">
            <Text className="text-sm font-semibold text-zinc-800">
              {asset.brand}
            </Text>

            <Text className="text-xs text-zinc-500">{asset.model}</Text>
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <View
              className={`flex-row items-center rounded-full px-3 py-1.5 ${status.bg}`}
            >
              <View
                className="mr-2 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: status.dot }}
              />

              <Text className={`text-xs font-bold ${status.color}`}>
                {status.label}
              </Text>
            </View>

            <View className="flex-row items-center">
              <TouchableOpacity onPress={onView} className="ml-3 p-2">
                <Eye size={18} color="#71717a" />
              </TouchableOpacity>

              <TouchableOpacity onPress={onEdit} className="ml-1 p-2">
                <Edit2 size={18} color="#71717a" />
              </TouchableOpacity>

              <TouchableOpacity onPress={onDelete} className="ml-1 p-2">
                <Trash2 size={18} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
