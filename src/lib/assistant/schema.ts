import { z } from 'zod';

export const categories = ['emergencia', 'seguranca_crime', 'saude', 'documentos', 'transporte_traslado', 'passeio_guia', 'concierge', 'hospedagem', 'informacao', 'reclamacao', 'outro'] as const;

export const triage = z.object({
  reply: z.string().describe('Resposta ao visitante, no idioma dele'),
  category: z.enum(categories),
  urgency: z.enum(['critica', 'alta', 'normal', 'baixa']),
  handling: z.enum(['respondido', 'equipe_gsa', 'autoridade', 'emergencia_123']),
  needs_contact: z.boolean().describe('true quando a equipe precisa do WhatsApp do visitante para continuar'),
  summary: z.string().describe('Resumo de uma frase para a equipe, em português'),
});
export type Triage = z.infer<typeof triage>;

export { emergencyPattern } from './emergency';
