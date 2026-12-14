export interface SecurityConfiguration {
  sessionHours: number;
  maxLoginAttempts: number;
  loginWindowMinutes: number;
  minimumPasswordLength: number;
}


export interface SecuritySettingsData
extends SecurityConfiguration {
passwordComplexityRequired: boolean;
maximumPasswordBytes: number;
publicRegistrationEnabled: boolean;
maintenanceModeAvailable: boolean;

version: number;
updatedAt: string;
}

export interface UpdateSecuritySettingsRequest
extends SecurityConfiguration {
expectedVersion: number;
}