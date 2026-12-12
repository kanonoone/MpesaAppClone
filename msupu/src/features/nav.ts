import { router } from 'expo-router';
import type { FlowParams } from './flows';

/** Open the money flow modal. */
export function openFlow(p: FlowParams) {
  const params: Record<string, string> = { kind: p.kind };
  if (p.id) params.id = p.id;
  if (p.to) params.to = p.to;
  if (p.phone) params.phone = p.phone;
  if (p.role) params.role = p.role;
  router.push({ pathname: '/flow', params });
}
