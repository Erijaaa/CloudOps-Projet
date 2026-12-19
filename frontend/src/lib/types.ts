export const ROLES = ["ADMIN", "DEVOPS", "VIEWER"] as const;
export const ENVIRONMENTS = ["DEV", "STAGING", "PROD"] as const;
export const SERVER_STATUSES = ["ONLINE", "OFFLINE", "MAINTENANCE"] as const;
export const APP_STATUSES = ["RUNNING", "STOPPED", "FAILED"] as const;
export const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const ALERT_STATUSES = ["OPEN", "ACKNOWLEDGED", "RESOLVED"] as const;
export const METRIC_TYPES = ["CPU", "RAM"] as const;
export const MEMBER_ROLES = ["LEAD", "MEMBER"] as const;

export type Role = (typeof ROLES)[number];

export interface User { id: string; email: string; fullName: string; role: Role; createdAt: string }
export interface Meta { total: number; page: number; limit: number; totalPages: number }
export interface Page<T> { data: T[]; meta: Meta }

export interface Project { id: string; name: string; description?: string; environment: string; createdAt: string }
export interface ProjectMember { id: string; projectId: string; userId: string; memberRole: string; createdAt: string }
export interface Server {
  id: string; name: string; provider: string; region: string;
  cpuCores: number; ramGb: number; storageGb: number; ipAddress: string; status: string; createdAt: string;
}
export interface Application { id: string; name: string; version: string; environment: string; status: string; serverId: string; createdAt: string }
export interface Metric { id: string; serverId: string; cpuUsage: number; ramUsage: number; available: boolean; createdAt: string }
export interface Uptime { serverId: string; samples: number; uptimePercent: number }
export interface AlertRule { id: string; name: string; metric: string; threshold: number; severity: string; serverId?: string; enabled: boolean; createdAt: string }
export interface Alert { id: string; ruleId?: string; serverId: string; severity: string; message: string; status: string; createdAt: string; resolvedAt?: string }
export interface DashboardSummary {
  totalProjects: number; totalServers: number; onlineServers: number; totalApplications: number;
  openAlerts: number; alertsBySeverity: Record<string, number>; avgCpu: number; avgRam: number;
}
