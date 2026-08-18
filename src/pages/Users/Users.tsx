import { useCallback, useEffect, useState } from "react";
import { Alert, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";

import { CardEmployeesModal } from "../../components/CardEmployeesModal/CardEmployeesModal";

import type { IUsers } from "../../@types/users";
import type { IEmployee } from "../../@types/employee";

import { api } from "../../services/api";
import { CardUsersContent } from "../../components/CardUsersContent/CardUsersContent";

export function Users() {
  const [users, setUsers] = useState<IUsers[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  /*
   * ==========================================================
   * BUSCAR USUÁRIOS
   * ==========================================================
   */

  const fetchUsers = useCallback(async (searchQuery: string = "") => {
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

  /*
   * ==========================================================
   * CARREGAMENTO INICIAL
   * ==========================================================
   */

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /*
   * ==========================================================
   * REFRESH PUXANDO A TELA
   * ==========================================================
   */

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await fetchUsers();
    } finally {
      setRefreshing(false);
    }
  }

  /*
   * ==========================================================
   * NOVO USUÁRIO
   * ==========================================================
   */

  function handleOpenModal() {
    setIsModalOpen(true);
  }

  /*
   * ==========================================================
   * CRIAR USUÁRIO A PARTIR DE UM COLABORADOR
   * ==========================================================
   */

  async function handleCreateUser(selectedEmployee: IEmployee) {
    if (!selectedEmployee) {
      return;
    }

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

        // Mantendo exatamente a regra
        // que você já utiliza no Web.
        password: "cerrado123",
      });

      setIsModalOpen(false);

      Alert.alert("Sucesso", "Usuário criado com sucesso!");

      await fetchUsers();
    } catch (error: any) {
      console.error("Erro ao criar usuário:", error.response?.data ?? error);

      Alert.alert(
        "Erro",
        error.response?.data?.message ??
          "Erro ao criar usuário. Verifique se o e-mail já existe.",
      );
    }
  }

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      {/* HEADER FIXO */}
      <View className="px-4 pt-3">
        <HeaderApp />
      </View>

      {/* CONTEÚDO ROLÁVEL */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
      >
        <CardUsersContent
          data={users}
          onAddUser={handleOpenModal}
          onSuccess={fetchUsers}
          onDeleteUser={(deletedId) => {
            setUsers((current) =>
              current.filter((user) => user.id !== deletedId),
            );
          }}
        />
      </ScrollView>

      {/* MODAL PARA ESCOLHER O COLABORADOR */}
      <CardEmployeesModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleCreateUser}
      />
    </SafeAreaView>
  );
}
