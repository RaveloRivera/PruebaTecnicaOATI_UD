import { z } from 'zod'

export const matchFormSchema = z
  .object({
    localId: z.number().int().positive('Selecciona el equipo local.'),
    visitanteId: z.number().int().positive('Selecciona el equipo visitante.'),
    golesLocal: z.number().int().min(0, 'Los goles no pueden ser negativos.'),
    golesVisitante: z.number().int().min(0, 'Los goles no pueden ser negativos.'),
    fecha: z.string().min(1, 'La fecha es obligatoria.'),
  })
  .refine((data) => data.localId !== data.visitanteId, {
    message: 'El equipo local y visitante no pueden ser el mismo.',
    path: ['visitanteId'],
  })
  .refine((data) => new Date(data.fecha) <= new Date(), {
    message: 'La fecha no puede ser futura.',
    path: ['fecha'],
  })

export type MatchFormValues = z.infer<typeof matchFormSchema>
