import { useEffect, useState } from "react";
import type { ICenter } from "../@types/center";
import { centerService } from "../services/centerService";
import { Alert } from "react-native";

export function useCenters(searchQuery: string = "") {
  const [data, setData] = useState<ICenter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function load() {
    try {
      setIsLoading(true);
      const centers = await centerService.fetchAll(searchQuery);
      setData(centers);
    } catch (err) {
      Alert.alert("Erro ao buscar colaboradores");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [searchQuery]);

  return { data, isLoading, refetch: load };
}
