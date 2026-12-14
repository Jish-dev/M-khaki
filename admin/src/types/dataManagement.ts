export interface DatabaseOverview {
  databaseName: string;

  connectionStatus: "connected";

  dataSize: number | null;
  storageSize: number | null;
  indexSize: number | null;

  totalCollections: number | null;
  totalDocuments: number | null;

  checkedAt: string;
}

export interface CollectionStatistics {
  name: string;
  label: string;

  exists: boolean;

  documentCount: number | null;

  dataSize: number | null;
  storageSize: number | null;
  indexSize: number | null;
}

export type DataExportType =
  | "content"
  | "configuration";

export interface DataManagementResponse {
  overview: DatabaseOverview;
  collections: CollectionStatistics[];
}