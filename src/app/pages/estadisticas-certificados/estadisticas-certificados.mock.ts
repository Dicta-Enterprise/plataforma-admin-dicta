import { DashboardCertificados } from './estadisticas-certificados.interfaces';

export const DASHBOARD_CERTIFICADOS_MOCK: DashboardCertificados = {
  resumen: {
    certificadosEmitidos: 128,
    alumnosActivos: 174,
    porcentajeAprobacion: 85,
    cursosCompletados: 151,
  },
  estadoCursos: {
    aprobados: 128,
    enProgreso: 96,
    reprobados: 23,
    sinIniciar: 41,
  },
  avancePorCurso: [
    { curso: 'Cyberbullying - Niños', avancePromedio: 82 },
    { curso: 'Grooming - Niños', avancePromedio: 74 },
    { curso: 'Tecnoadicción - Jóvenes', avancePromedio: 61 },
    { curso: 'Sexting - Jóvenes', avancePromedio: 55 },
    { curso: 'Cyberbullying - Padres', avancePromedio: 68 },
    { curso: 'Tecnoestrés - Padres', avancePromedio: 47 },
  ],
  puntajePorCurso: [
    { curso: 'Cyberbullying - Niños', puntajePromedio: 88 },
    { curso: 'Grooming - Niños', puntajePromedio: 79 },
    { curso: 'Tecnoadicción - Jóvenes', puntajePromedio: 72 },
    { curso: 'Sexting - Jóvenes', puntajePromedio: 64 },
    { curso: 'Cyberbullying - Padres', puntajePromedio: 91 },
    { curso: 'Tecnoestrés - Padres', puntajePromedio: 58 },
  ],
  certificadosPorTipo: [
    { tipo: 'NINO', cantidad: 52 },
    { tipo: 'JOVEN', cantidad: 41 },
    { tipo: 'RECONOCIMIENTO', cantidad: 35 },
  ],
  certificadosRecientes: [
    {
      codigo: 'CERT-2026-0128',
      titular: 'Sofía Martínez',
      curso: 'Cyberbullying - Niños',
      tipo: 'NINO',
      fechaEmision: '2026-10-14',
      estado: 'EMITIDA',
    },
    {
      codigo: 'CERT-2026-0127',
      titular: 'Mateo Rodríguez',
      curso: 'Tecnoadicción - Jóvenes',
      tipo: 'JOVEN',
      fechaEmision: '2026-10-13',
      estado: 'EMITIDA',
    },
    {
      codigo: 'CERT-2026-0126',
      titular: 'Laura Gómez',
      curso: 'Cyberbullying - Padres',
      tipo: 'RECONOCIMIENTO',
      fechaEmision: '2026-10-13',
      estado: 'EMITIDA',
    },
    {
      codigo: 'CERT-2026-0125',
      titular: 'Daniel Herrera',
      curso: 'Grooming - Niños',
      tipo: 'NINO',
      fechaEmision: '2026-10-12',
      estado: 'ANULADA',
    },
    {
      codigo: 'CERT-2026-0124',
      titular: 'Valentina Castro',
      curso: 'Sexting - Jóvenes',
      tipo: 'JOVEN',
      fechaEmision: '2026-10-11',
      estado: 'EMITIDA',
    },
  ],
};
