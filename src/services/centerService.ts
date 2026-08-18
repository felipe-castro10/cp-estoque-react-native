import { api } from "./api";

export const centerService = {
  async fetchAll(searchQuery: string = "") {
    const response = await api.get("/centers/fetch");

    const rawCenters = response.data.centers || response.data;

    return rawCenters.map((raw: any) => ({
      id: raw._id.value, // Acessando o valor dentro do objeto _id
      neighborhood: raw.props.neighborhood,
      bpId: raw.props.bpId,
      center: raw.props.center,
      zipCode: raw.props.zipCode,
      city: raw.props.city,
      cnpj: raw.props.cnpj,
      address: raw.props.address,
      legalName: raw.props.legalName,
      state: raw.props.state,
    }));
  },
};
