import { z } from 'zod'

export const teamFormSchema = z.object({
  nombre: z
    .string()
    .min(1, 'El nombre del equipo es obligatorio.')
    .max(100, 'El nombre no puede superar los 100 caracteres.'),
})

export type TeamFormValues = z.infer<typeof teamFormSchema>
