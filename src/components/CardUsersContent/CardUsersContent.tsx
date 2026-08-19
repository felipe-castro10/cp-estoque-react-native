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
import { useThemeContext } from "../../contexts/ThemeContext";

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

  const [userToEdit, setUserToEdit] = useState<IUsers | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const { theme } = useThemeContext();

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

  function handleOpenEdit(user: IUsers) {
    setUserToEdit(user);
    setIsEditModalOpen(true);
  }

  function renderUserCard(user: IUsers, index: number) {
    const avatarBackground =
      AVATAR_BACKGROUNDS[index % AVATAR_BACKGROUNDS.length];

    const isAdmin = user.type === "admin";

    const isDeleting = deletingUserId === user.id;

    return (
      <View
        key={user.id}
        className="mb-4 rounded-2xl border p-4 shadow-sm"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        <View className="flex-row items-start justify-between">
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
              <User size={25} color={theme.COLORS.TEXT_SECONDARY} />
            </View>
          )}

          <View className="rounded-full bg-green-50 px-3 py-1.5">
            <Text className="text-xs font-bold text-green-600">Ativado</Text>
          </View>
        </View>

        <View className="mt-4">
          <Text
            numberOfLines={1}
            className="text-lg font-bold"
            style={{
              color: theme.COLORS.TEXT_PRIMARY,
            }}
          >
            {user.name}
          </Text>

          <Text
            numberOfLines={1}
            className="mt-1 text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            {user.email}
          </Text>
        </View>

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

          <Text
            className="text-xs"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            {formatDate(user.createdAt as any)}
          </Text>
        </View>

        <View
          className="mt-4 flex-row justify-end border-t pt-3"
          style={{
            borderColor: theme.COLORS.BORDER,
          }}
        >
          <Pressable
            onPress={() => handleOpenEdit(user)}
            className="mr-2 h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: theme.COLORS.BACKGROUND,
            }}
          >
            <Edit2 size={18} color={theme.COLORS.TEXT_SECONDARY} />
          </Pressable>

          <Pressable
            disabled={isDeleting}
            onPress={() => handleDeleteUser(user.id)}
            className="h-10 w-10 items-center justify-center rounded-full bg-red-50"
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={theme.COLORS.RED_200} />
            ) : (
              <Trash2 size={18} color={theme.COLORS.RED_200} />
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View>
      <View className="mb-5">
        <Text
          className="text-2xl font-bold"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        >
          Gestão de usuários
        </Text>

        <Text
          className="mt-1 text-sm"
          style={{
            color: theme.COLORS.TEXT_SECONDARY,
          }}
        >
          Gerencie os usuários do sistema
        </Text>
      </View>

      <View
        className="mb-4 flex-row items-center rounded-full border px-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        <Search size={18} color={theme.COLORS.TEXT_SECONDARY} />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar por nome, e-mail ou tipo..."
          placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
          className="ml-2 flex-1 py-3 text-sm"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        />
      </View>

      <Pressable
        onPress={onAddUser}
        className="mb-5 flex-row items-center justify-center rounded-full bg-blue-500 py-3"
      >
        <Plus size={18} color="#ffffff" />

        <Text className="ml-2 font-bold text-white">Novo Usuário</Text>
      </Pressable>

      {filteredUsers.length === 0 ? (
        <View
          className="items-center rounded-2xl px-6 py-12"
          style={{
            backgroundColor: theme.COLORS.SURFACE,
          }}
        >
          <User size={38} color={theme.COLORS.TEXT_SECONDARY} />

          <Text
            className="mt-3 text-center text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Nenhum usuário encontrado.
          </Text>
        </View>
      ) : (
        filteredUsers.map(renderUserCard)
      )}

      {/*
        EditUserModal entrará aqui.
      */}
    </View>
  );
}
