export interface Camera {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  ipAddress: string;
  macAddress: string;
  firmwareVersion: string;
  location: string;
  type: string;
  installDate: string;
  warrantyDate: string;
  status: 'active' | 'inactive' | 'maintenance';
}

export interface CameraQuery {
  search?: string;
  manufacturer?: string;
  type?: string;
  location?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

