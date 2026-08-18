import { api } from "./api";

export const employeeService = {
  async fetchAll(searchQuery: string = "") {
    const response = await api.get("/employees/fetch", {
      params: {
        q: searchQuery,
      },
    });

    const rawData = response.data.fetch || response.data;

    return rawData.map((raw: any) => ({
      id: raw._id.value,
      bpId: raw.props.bpId,
      name: raw.props.name,
      email: raw.props.email,
      cpf: raw.props.cpf,
      centro: raw.props.centro,
      phone: raw.props.telefone,
      urlPhoto: raw.props.urlPhoto,
    }));
  },
};
