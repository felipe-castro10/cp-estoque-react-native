import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { Edit2, Plus, Search, Trash2, User } from "lucide-react-native";

import type { IUsers } from "../../@types/users";

import { api } from "../../services/api";
import { formatDate } from "../../utils/formatData";
import { useThemeContext } from "../../contexts/themeContext";

interface CardUsersContentProps {
  data: IUsers[];
  onAddUser: () => void;
  onSuccess: () => Promise<void> | void;
  onDeleteUser: (id: string) => void;
}

const AVATAR_BACKGROUNDS = ["bg-violet-100", "bg-sky-100", "bg-emerald-100"];

export function CardUsersContent({
  data,
  onAddUser,
  onSuccess,
  onDeleteUser,
}: CardUsersContentProps) {
  const [search, setSearch] = useState("");
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  /*
   * ==========================================================
   * EDIÇÃO
   * ==========================================================
   *
   * Por enquanto deixamos preparado.
   * Quando você me passar o EditUserModal.tsx,
   * conectamos aqui da mesma forma que fizemos
   * com NewAssetModal.
   */

  const [userToEdit, setUserToEdit] = useState<IUsers | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  /*
   * ==========================================================
   * FILTRO
   * ==========================================================
   */

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    if (!normalizedSearch) {
      return data;
    }

    return data.filter((user) => {
      const name = user.name?.toLowerCase() ?? "";

      const email = user.email?.toLowerCase() ?? "";

      const type = user.type?.toLowerCase() ?? "";

      return (
        name.includes(normalizedSearch) ||
        email.includes(normalizedSearch) ||
        type.includes(normalizedSearch)
      );
    });
  }, [data, search]);

  /*
   * ==========================================================
   * EXCLUIR
   * ==========================================================
   */

  function handleDeleteUser(id: string) {
    Alert.alert(
      "Excluir usuário",
      "Tem certeza que deseja excluir este usuário?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => executeDeleteUser(id),
        },
      ],
    );
  }

  async function executeDeleteUser(id: string) {
    try {
      setDeletingUserId(id);

      await api.delete(`/users/${id}`);

      onDeleteUser(id);

      await onSuccess();

      Alert.alert("Sucesso", "Usuário deletado com sucesso!");
    } catch (error: any) {
      console.error("Erro ao deletar usuário:", error.response?.data ?? error);

      Alert.alert(
        "Erro",
        error.response?.data?.message ?? "Erro ao deletar o usuário.",
      );
    } finally {
      setDeletingUserId(null);
    }
  }

  /*
   * ==========================================================
   * EDITAR
   * ==========================================================
   */

  function handleOpenEdit(user: IUsers) {
    setUserToEdit(user);
    setIsEditModalOpen(true);
  }

  /*
   * ==========================================================
   * CARD DO USUÁRIO
   * ==========================================================
   */

  function renderUserCard(user: IUsers, index: number) {
    const { theme } = useThemeContext();
    const avatarBackground =
      AVATAR_BACKGROUNDS[index % AVATAR_BACKGROUNDS.length];

    const isAdmin = user.type === "admin";

    const isDeleting = deletingUserId === user.id;

    return (
      <View
        key={user.id}
        style={{ backgroundColor: theme.COLORS.BACKGROUND }}
        className="mb-4 rounded-2xl border border-zinc-200 p-4 shadow-sm"
      >
        {/* HEADER DO CARD */}
        <View className="flex-row items-start justify-between">
          {/* AVATAR */}
          {user.urlPhoto ? (
            <Image
              source={{
                uri: user.urlPhoto,
              }}
              className="h-14 w-14 rounded-full"
            />
          ) : (
            <View
              className={`h-14 w-14 items-center justify-center rounded-full ${avatarBackground}`}
            >
              <User size={25} color="#52525b" />
            </View>
          )}

          {/* STATUS */}
          <View className="rounded-full bg-green-50 px-3 py-1.5">
            <Text className="text-xs font-bold text-green-600">Ativado</Text>
          </View>
        </View>

        {/* INFORMAÇÕES */}
        <View className="mt-4">
          <Text numberOfLines={1} className="text-lg font-bold text-zinc-900">
            {user.name}
          </Text>

          <Text numberOfLines={1} className="mt-1 text-sm text-zinc-500">
            {user.email}
          </Text>
        </View>

        {/* TIPO + DATA */}
        <View className="mt-4 flex-row items-center justify-between">
          <View
            className={`rounded-md border px-3 py-1 ${
              isAdmin
                ? "border-purple-200 bg-purple-50"
                : "border-blue-200 bg-blue-50"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                isAdmin ? "text-purple-600" : "text-blue-600"
              }`}
            >
              {isAdmin ? "admin" : "standard"}
            </Text>
          </View>

          <Text className="text-xs text-zinc-400">
            {formatDate(user.createdAt as any)}
          </Text>
        </View>

        {/* AÇÕES */}
        <View className="mt-4 flex-row justify-end border-t border-zinc-100 pt-3">
          <Pressable
            onPress={() => handleOpenEdit(user)}
            className="mr-2 h-10 w-10 items-center justify-center rounded-full bg-zinc-100"
          >
            <Edit2 size={18} color="#71717a" />
          </Pressable>

          <Pressable
            disabled={isDeleting}
            onPress={() => handleDeleteUser(user.id)}
            className={`h-10 w-10 items-center justify-center rounded-full ${
              isDeleting ? "bg-red-100" : "bg-red-50"
            }`}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#ef4444" />
            ) : (
              <Trash2 size={18} color="#ef4444" />
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <View>
      {/* ========================================================
          TOOLBAR
      ======================================================== */}

      <View className="mb-5">
        <Text className="text-2xl font-bold text-zinc-900">
          Gestão de usuários
        </Text>

        <Text className="mt-1 text-sm text-zinc-500">
          Gerencie os usuários do sistema
        </Text>
      </View>

      {/* BUSCA */}
      <View className="mb-4 flex-row items-center rounded-full border border-zinc-200 bg-white px-4">
        <Search size={18} color="#71717a" />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar por nome, e-mail ou tipo..."
          placeholderTextColor="#a1a1aa"
          className="ml-2 flex-1 py-3 text-sm text-zinc-900"
        />
      </View>

      {/* NOVO USUÁRIO */}
      <Pressable
        onPress={onAddUser}
        className="mb-5 flex-row items-center justify-center rounded-full bg-blue-500 py-3"
      >
        <Plus size={18} color="#ffffff" />

        <Text className="ml-2 font-bold text-white">Novo Usuário</Text>
      </Pressable>

      {/* ========================================================
          LISTA
      ======================================================== */}

      {filteredUsers.length === 0 ? (
        <View className="items-center rounded-2xl bg-white px-6 py-12">
          <User size={38} color="#a1a1aa" />

          <Text className="mt-3 text-center text-sm text-zinc-500">
            Nenhum usuário encontrado.
          </Text>
        </View>
      ) : (
        filteredUsers.map((user, index) => renderUserCard(user, index))
      )}

      {/* ========================================================
          EDIT USER MODAL
      ======================================================== */}

      {/*
        Quando você migrar o EditUserModal para React Native,
        coloque aqui:

        <EditUserModal
          visible={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={userToEdit}
          onSuccess={onSuccess}
        />
      */}
    </View>
  );
}
