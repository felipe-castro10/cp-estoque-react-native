export interface ICampaign {
  id: string;
  name: string;
  status: "OPEN" | "CLOSED" | string;
  createdAt?: string;
  closedAt?: string | null;
}
