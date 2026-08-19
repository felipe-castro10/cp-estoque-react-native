import { useCallback, useEffect, useState } from "react";
import { Alert, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";
import { CardEmployeesModal } from "../../components/CardEmployeesModal/CardEmployeesModal";
import { CardUsersContent } from "../../components/CardUsersContent/CardUsersContent";

import type { IUsers } from "../../@types/users";
import type { IEmployee } from "../../@types/employee";

import { api } from "../../services/api";
import { useThemeContext } from "../../contexts/ThemeContext";

export function Users() {
  const [users, setUsers] = useState<IUsers[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const { theme } = useThemeContext();

  const fetchUsers = useCallback(async (searchQuery = "") => {
    try {
      const response = await api.get("/users/fetch", {
        params: {
          q: searchQuery,
          _t: Date.now(),
        },
      });

      const rawUsers = response.data.fetch || response.data;

      const formattedUsers: IUsers[] = rawUsers.map((raw: any) => ({
        id: raw.id,
        name: raw.name,
        email: raw.email,
        type: raw.type,
        urlPhoto: raw.urlPhoto,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      }));

      setUsers(formattedUsers);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);

      Alert.alert("Erro", "Não foi possível carregar os usuários.");
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await fetchUsers();
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCreateUser(selectedEmployee: IEmployee) {
    if (!selectedEmployee.email) {
      Alert.alert(
        "Atenção",
        "Este colaborador não possui um e-mail cadastrado.",
      );
      return;
    }

    try {
      await api.post("/users", {
        name: selectedEmployee.name,
        email: selectedEmployee.email,
        type: "standard",
        urlPhoto: selectedEmployee.urlPhoto || null,
        password: "cerrado123",
      });

      setIsModalOpen(false);

      Alert.alert("Sucesso", "Usuário criado com sucesso!");

      await fetchUsers();
    } catch (error: any) {
      console.error("Erro ao criar usuário:", error.response?.data);

      Alert.alert(
        "Erro",
        error.response?.data?.message ?? "Erro ao criar usuário.",
      );
    }
  }

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        backgroundColor: theme.COLORS.BACKGROUND,
      }}
    >
      <View className="px-4 pt-3">
        <HeaderApp />
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.COLORS.BLUE_200}
          />
        }
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
      >
        <CardUsersContent
          data={users}
          onAddUser={() => setIsModalOpen(true)}
          onSuccess={fetchUsers}
          onDeleteUser={(deletedId) => {
            setUsers((current) =>
              current.filter((user) => user.id !== deletedId),
            );
          }}
        />
      </ScrollView>

      <CardEmployeesModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleCreateUser}
      />
    </SafeAreaView>
  );
}
