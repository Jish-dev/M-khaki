export type ServiceStatus =
  | "operational"
  | "degraded"
  | "unavailable"
  | "configured"
  | "disabled"
  | "unknown";

export interface HealthService {
  id: string;
  name: string;
  description: string;
  status: ServiceStatus;
  responseTime?: number;
}

export interface SystemHealthData {
  status: "operational" | "degraded";

  checkedAt: string;
  responseTime: number;
  uptimeSeconds: number;

  services: HealthService[];

  memory: {
    rss: number;
    heapUsed: number;
    heapTotal: number;
    heapLimit: number;
    external: number;
    heapUsagePercentage: number;
  };

  system: {
    application: string;
    version: string;
    environment: string;
    nodeVersion: string;
    platform: string;
    architecture: string;
  };

  mithra: {
    provider: string;
    model: string | null;
    enabled: boolean | null;
    apiKeyConfigured: boolean;
    connectivity: string;
    status: ServiceStatus;
  };
}

export interface SystemHealthResponse {
  success: boolean;
  data: SystemHealthData;
}