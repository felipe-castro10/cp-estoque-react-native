import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
  Image,
} from "react-native";

import { Search, X, Check } from "lucide-react-native";

import type { IEmployee } from "../../@types/employee";
import { useEmployees } from "../../hooks/useEmployees";
import { formatCPF } from "../../utils/formatCPF";

interface CardEmployeesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect?: (employee: IEmployee) => void;
}

export function CardEmployeesModal({
  visible,
  onClose,
  onSelect,
}: CardEmployeesModalProps) {
  const { data: employees = [], isLoading } = useEmployees();

  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<IEmployee | null>(
    null,
  );

  const filteredEmployees = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    if (!normalizedSearch) {
      return employees;
    }

    return employees.filter(
      (employee) =>
        employee.name.toLowerCase().includes(normalizedSearch) ||
        employee.bpId.includes(search) ||
        employee.cpf.includes(search),
    );
  }, [employees, search]);

  function handleClose() {
    setSearch("");
    setSelectedEmployee(null);
    onClose();
  }

  function handleConfirm() {
    if (!selectedEmployee) {
      return;
    }

    onSelect?.(selectedEmployee);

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
        <View className="max-h-[90%] rounded-t-[28px] bg-zinc-50">
          {/* Header */}
          <View className="border-b border-zinc-200 px-5 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xl font-bold text-zinc-900">
                  Selecione um colaborador
                </Text>

                <Text className="mt-1 text-sm text-zinc-500">
                  Escolha quem será responsável pelo ativo
                </Text>
              </View>

              <Pressable
                onPress={handleClose}
                className="ml-3 h-10 w-10 items-center justify-center rounded-full bg-zinc-100"
              >
                <X size={21} color="#52525b" />
              </Pressable>
            </View>

            {/* Busca */}
            <View className="mt-4 flex-row items-center rounded-full border border-zinc-200 bg-white px-4">
              <Search size={19} color="#71717a" />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Nome, BP ou CPF..."
                placeholderTextColor="#a1a1aa"
                className="ml-2 flex-1 py-3 text-sm text-zinc-900"
              />
            </View>
          </View>

          {/* Lista */}
          {isLoading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator size="large" color="#2563eb" />

              <Text className="mt-3 text-sm text-zinc-500">
                Carregando colaboradores...
              </Text>
            </View>
          ) : filteredEmployees.length === 0 ? (
            <View className="items-center justify-center px-6 py-16">
              <Text className="text-center text-zinc-500">
                Nenhum colaborador encontrado.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredEmployees}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: 20,
                paddingBottom: 20,
              }}
              renderItem={({ item }) => {
                const selected = selectedEmployee?.id === item.id;

                return (
                  <Pressable
                    onPress={() => setSelectedEmployee(item)}
                    className={`mb-3 rounded-2xl border-2 bg-white p-4 ${
                      selected ? "border-blue-500" : "border-zinc-200"
                    }`}
                  >
                    <View className="flex-row items-start">
                      {item.urlPhoto ? (
                        <Image
                          source={{ uri: item.urlPhoto }}
                          className="h-14 w-14 rounded-full"
                        />
                      ) : (
                        <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                          <Text className="text-lg font-bold text-blue-600">
                            {item.name.charAt(0)}
                          </Text>
                        </View>
                      )}

                      <View className="ml-3 flex-1">
                        <View className="flex-row items-start justify-between">
                          <Text
                            numberOfLines={1}
                            className="flex-1 text-base font-bold text-zinc-900"
                          >
                            {item.name}
                          </Text>

                          {selected && (
                            <View className="ml-2 h-6 w-6 items-center justify-center rounded-full bg-blue-500">
                              <Check size={15} color="#ffffff" />
                            </View>
                          )}
                        </View>

                        <Text
                          numberOfLines={1}
                          className="mt-1 text-sm text-zinc-500"
                        >
                          {item.email || "Sem e-mail cadastrado"}
                        </Text>

                        <View className="mt-3 flex-row flex-wrap">
                          <View className="mr-2 rounded-md border border-blue-200 bg-blue-50 px-2 py-1">
                            <Text className="text-xs font-medium text-blue-600">
                              BP: {item.bpId}
                            </Text>
                          </View>

                          <View className="rounded-md border border-purple-200 bg-purple-50 px-2 py-1">
                            <Text className="text-xs font-medium text-purple-600">
                              {formatCPF(item.cpf)}
                            </Text>
                          </View>
                        </View>

                        <Text className="mt-2 text-xs text-zinc-400">
                          {item.centro}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              }}
            />
          )}

          {/* Rodapé */}
          <View className="border-t border-zinc-200 bg-white px-5 py-4">
            <Pressable
              onPress={handleConfirm}
              disabled={!selectedEmployee}
              className={`items-center justify-center rounded-xl py-4 ${
                selectedEmployee ? "bg-green-500" : "bg-zinc-300"
              }`}
            >
              <Text className="font-bold text-white">Atribuir colaborador</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
