export interface IAuditItem {
  itemId: string;
  campaignId: string;
  assetId: string;
  status: string; // PENDING, FOUND, DAMAGED, MISSING
  observation: string | null;
  assetName: string;
  assetPatrimony: string;
  assetBrand: string;
  assetModel: string;
}
