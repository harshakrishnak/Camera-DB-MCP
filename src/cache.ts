import { Camera, CameraQuery } from './types.js';
import { generateCameras } from './dataGenerator.js';

class CameraCache {
  private cameras: Map<string, Camera> = new Map();
  private initialized: boolean = false;

  initialize(): void {
    if (this.initialized) {
      return;
    }

    console.error('Generating 10,000 camera records...');
    const cameras = generateCameras(10000);
    
    for (const camera of cameras) {
      this.cameras.set(camera.id, camera);
    }

    this.initialized = true;
    console.error(`Loaded ${this.cameras.size} cameras into cache`);
  }

  getCamera(id: string): Camera | undefined {
    return this.cameras.get(id);
  }

  getAllCameras(): Camera[] {
    return Array.from(this.cameras.values());
  }

  queryCameras(query: CameraQuery): { cameras: Camera[]; total: number } {
    let results = this.getAllCameras();

    // Apply filters
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      results = results.filter(camera =>
        camera.name.toLowerCase().includes(searchLower) ||
        camera.model.toLowerCase().includes(searchLower) ||
        camera.manufacturer.toLowerCase().includes(searchLower) ||
        camera.location.toLowerCase().includes(searchLower) ||
        camera.ipAddress.includes(searchLower) ||
        camera.macAddress.toLowerCase().includes(searchLower)
      );
    }

    if (query.manufacturer) {
      results = results.filter(camera =>
        camera.manufacturer.toLowerCase() === query.manufacturer!.toLowerCase()
      );
    }

    if (query.type) {
      results = results.filter(camera =>
        camera.type.toLowerCase() === query.type!.toLowerCase()
      );
    }

    if (query.location) {
      results = results.filter(camera =>
        camera.location.toLowerCase().includes(query.location!.toLowerCase())
      );
    }

    if (query.status) {
      results = results.filter(camera =>
        camera.status.toLowerCase() === query.status!.toLowerCase()
      );
    }

    const total = results.length;

    // Apply pagination
    const offset = query.offset || 0;
    const limit = query.limit || 100;

    results = results.slice(offset, offset + limit);

    return { cameras: results, total };
  }

  getStats(): {
    total: number;
    byManufacturer: Record<string, number>;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
  } {
    const cameras = this.getAllCameras();
    const stats = {
      total: cameras.length,
      byManufacturer: {} as Record<string, number>,
      byType: {} as Record<string, number>,
      byStatus: {} as Record<string, number>
    };

    for (const camera of cameras) {
      stats.byManufacturer[camera.manufacturer] =
        (stats.byManufacturer[camera.manufacturer] || 0) + 1;
      stats.byType[camera.type] = (stats.byType[camera.type] || 0) + 1;
      stats.byStatus[camera.status] = (stats.byStatus[camera.status] || 0) + 1;
    }

    return stats;
  }
}

export const cameraCache = new CameraCache();

