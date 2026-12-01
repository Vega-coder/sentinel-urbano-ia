export type RiskLevel = 'verde' | 'amarillo' | 'naranja' | 'rojo';

export type LifecycleStage =
  | 'detectado'
  | 'alerta_generada'
  | 'verificacion_humana'
  | 'priorizado'
  | 'asignado'
  | 'recepcion_confirmada'
  | 'en_atencion'
  | 'seguimiento'
  | 'cerrado'
  | 'evaluado'
  | 'descartado';

export type VerificationStatus = 'pendiente' | 'confirmado' | 'descartado';

export type EventCategory =
  | 'incendio'
  | 'humo'
  | 'caida_persona'
  | 'persona_inmovil'
  | 'aglomeracion'
  | 'agresion_fisica'
  | 'rina'
  | 'intrusion'
  | 'objeto_abandonado'
  | 'hurto_presunto'
  | 'accidente_transito'
  | 'inundacion'
  | 'obstruccion_via'
  | 'panico_colectivo'
  | 'amenaza_grave';

export type AgencyId =
  | 'policia'
  | 'bomberos'
  | 'salud'
  | 'defensa_civil'
  | 'transito'
  | 'riesgo'
  | 'ejercito'
  | 'alcaldia';

export type UserRole =
  | 'Operador C4'
  | 'Supervisor de Turno'
  | 'Comandante Institucional'
  | 'Administrador Multigobierno';

export interface TenantConfig {
  id: string;
  name: string;
  shortName: string;
  city: string;
  country: string;
  center: [number, number];
  zoom: number;
  accentColor: string;
  activeModules: string[];
  licenseTier: 'Piloto MVP' | 'Institucional Pro' | 'Metropolitano Enterprise';
}

export type CameraType =
  | 'Cámara IP'
  | 'CCTV Compatible'
  | 'Gubernamental'
  | 'Privada Autorizada'
  | 'Sensor IoT Urbano';

export type CameraProtocol = 'RTSP' | 'ONVIF' | 'API REST' | 'MQTT/TLS';

export type CameraScene = 'intersection' | 'plaza' | 'perimeter' | 'transit' | 'industrial';

export interface CameraDevice {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  zone: string;
  type: CameraType;
  protocol: CameraProtocol;
  streamUrl: string;
  status: 'online' | 'degraded' | 'offline';
  fps: number;
  latencyMs: number;
  resolution: string;
  lat: number;
  lng: number;
  scene: CameraScene;
  aiEnabled: boolean;
  privacyMask: boolean;
  lastHeartbeat: string;
}

export interface BoundingBox {
  id: string;
  label: string;
  confidence: number;
  x: number; // percentage 0..100
  y: number;
  w: number;
  h: number;
  color: string;
  isRisk?: boolean;
}

export interface IncidentActuacion {
  id: string;
  timestamp: string;
  author: string;
  agency?: string;
  note: string;
  stage: LifecycleStage;
  photoAttached?: boolean;
}

export interface Incident {
  id: string;
  tenantId: string;
  title: string;
  category: EventCategory;
  categoryLabel: string;
  detectedAt: string;
  lat: number;
  lng: number;
  address: string;
  zone: string;
  cameraId: string | null; // null if manual report
  cameraName: string;
  source: 'IA Visión Computacional' | 'Reporte Manual C4' | 'App Móvil Institucional' | 'Sensor IoT';
  aiConfidence: number; // 0..100 (distinct from severity!)
  riskLevel: RiskLevel;
  verificationStatus: VerificationStatus;
  lifecycleStage: LifecycleStage;
  assignedAgency: AgencyId | null;
  assignedUnit: string | null;
  description: string;
  evidenceBoxes: BoundingBox[];
  actuaciones: IncidentActuacion[];
  responseTimeSec?: number;
  evaluationScore?: number;
  evaluationNotes?: string;
  isMvpPriority?: boolean;
}

export interface MapResource {
  id: string;
  tenantId: string;
  name: string;
  type: 'hospital' | 'policia' | 'bomberos' | 'punto_seguro' | 'zona_riesgo';
  lat: number;
  lng: number;
  capacity?: string;
  status: string;
  agencyId?: AgencyId;
}

export interface EvacuationCorridor {
  id: string;
  tenantId: string;
  name: string;
  type: 'evacuacion' | 'acceso_emergencia';
  points: [number, number][];
  capacityNote: string;
}

export interface AgencyProfile {
  id: AgencyId;
  name: string;
  shortName: string;
  protocolCode: string;
  activeUnits: number;
  avgResponseMin: number;
  permissions: string[];
  channels: ('Panel Web' | 'App Móvil' | 'Webhook' | 'API REST' | 'SMS' | 'Radio Digital' | 'Correo')[];
  legalScope: string;
  integrationStatus: 'Conectado' | 'En pruebas' | 'Standby';
  endpoint: string;
}

export interface DispatchNotification {
  id: string;
  tenantId: string;
  incidentId: string;
  timestamp: string;
  channel: 'Panel Web' | 'App Móvil' | 'Push' | 'Correo' | 'SMS' | 'Webhook' | 'API REST';
  recipient: string;
  summary: string;
  status: 'Entregado' | 'Confirmado' | 'En cola';
  payloadPreview: string;
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  timestamp: string;
  actor: string;
  role: UserRole | 'Motor IA' | 'Unidad Móvil';
  action: string;
  targetId: string;
  details: string;
  ipHash: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  agency: string;
  mfaEnabled: boolean;
  lastLogin: string;
  status: 'Activo' | 'En turno';
}

export interface ProtocolDoc {
  id: string;
  code: string;
  title: string;
  category: EventCategory | 'general';
  riskLevel: RiskLevel;
  agencies: AgencyId[];
  steps: string[];
  guardrail: string;
}
