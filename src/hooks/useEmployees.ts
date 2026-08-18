import { useEffect, useState } from "react";
import type { IEmployee } from "../@types/employee";
import { employeeService } from "../services/employeeService";
import { Alert } from "react-native";

export function useEmployees(searchQuery: string = "") {
  const [data, setData] = useState<IEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function load() {
    try {
      setIsLoading(true);
      const employees = await employeeService.fetchAll(searchQuery);
      setData(employees);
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
