export interface IAsset {
  id: string;
  name: string;
  patrimonyTag: string;
  serialNumber: string;
  brand: string;
  model: string;
  status: 'available' | 'in_use' | 'maintenance';
  specs: Record<string, string | number>;
  purchaseDate: string; // Datas vêm da API como string ISO
  warrantyExpirationDate?: string;
  locationId?: string;
  assignedTo?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt?: string;
  images?: string[];
}