
export interface MithraConfiguration {
  enabled: boolean;
  model: string;
  timeout: number;
  maxOutputTokens: number;
  dailyStudentLimit: number;
}

export interface MithraSettingsData
  extends MithraConfiguration {
  provider: "gemini";
  apiKeyConfigured: boolean;
  version: number;
  updatedAt: string;
}

export interface UpdateMithraSettingsRequest
  extends MithraConfiguration {
  expectedVersion: number;
}

export interface MithraConnectionResult {
  connected: boolean;
  model: string;
  responseTime: number;
  checkedAt: string;
}
