import { Camera } from './types.js';

const manufacturers = [
  'Hikvision', 'Dahua', 'Axis', 'Bosch', 'Sony', 'Panasonic',
  'Hanwha Techwin', 'Vivotek', 'Pelco', 'Avigilon', 'Uniview', 'Tiandy'
];

const models = [
  'DS-2CD2T47G1-L', 'IPC-HDW5442T-ASE', 'P3245-LVE', 'MIC-7000',
  'SNC-VB770', 'WV-SFV481L', 'QNV-6013R', 'IP8163HP', 'Spectra IV',
  'H4A', 'IPC-EW5541-AS', 'IPC-EW5541-AS', 'DS-2CD2043G0-I', 'IPC-HFW5442T-ASE'
];

const locations = [
  'Main Entrance', 'Parking Lot A', 'Parking Lot B', 'Reception Area',
  'Server Room', 'Warehouse', 'Loading Dock', 'Office Floor 1',
  'Office Floor 2', 'Office Floor 3', 'Stairwell A', 'Stairwell B',
  'Elevator Lobby', 'Cafeteria', 'Conference Room 1', 'Conference Room 2',
  'Security Office', 'Back Entrance', 'Side Entrance', 'Rooftop'
];

const types = [
  'Dome', 'Bullet', 'PTZ', 'Box', 'Fisheye', 'Thermal', 'IP', 'Analog'
];

const firmwareVersions = [
  'V5.7.0', 'V4.61.0', 'V9.80', 'V7.90', 'V6.50', 'V5.20', 'V3.10', 'V2.40'
];

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomIP(): string {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

function randomMAC(): string {
  const hex = '0123456789ABCDEF';
  let mac = '';
  for (let i = 0; i < 6; i++) {
    if (i > 0) mac += ':';
    mac += hex[Math.floor(Math.random() * 16)] + hex[Math.floor(Math.random() * 16)];
  }
  return mac;
}

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

export function generateCamera(id: number): Camera {
  const installDate = randomDate(new Date(2020, 0, 1), new Date(2024, 11, 31));
  const installDateObj = new Date(installDate);
  const warrantyDate = new Date(installDateObj);
  warrantyDate.setFullYear(warrantyDate.getFullYear() + Math.floor(Math.random() * 3) + 1);
  
  const manufacturer = randomElement(manufacturers);
  const model = randomElement(models);
  
  return {
    id: `CAM-${String(id).padStart(6, '0')}`,
    name: `${manufacturer} ${model} - ${randomElement(locations)}`,
    model: model,
    manufacturer: manufacturer,
    ipAddress: randomIP(),
    macAddress: randomMAC(),
    firmwareVersion: randomElement(firmwareVersions),
    location: randomElement(locations),
    type: randomElement(types),
    installDate: installDate,
    warrantyDate: warrantyDate.toISOString().split('T')[0],
    status: randomElement(['active', 'inactive', 'maintenance'] as const)
  };
}

export function generateCameras(count: number): Camera[] {
  const cameras: Camera[] = [];
  for (let i = 1; i <= count; i++) {
    cameras.push(generateCamera(i));
  }
  return cameras;
}

