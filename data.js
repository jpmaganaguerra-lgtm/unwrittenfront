/* Datos de propiedades y políticas.
   TODO: sustituir por datos reales (CMS / PMS). Todos los precios y
   disponibilidades de este archivo son de EJEMPLO y no son ofertas reales. */
window.UNWRITTEN_DATA = {
  currency: "MXN",
  taxRate: 0.16, // IVA hospedaje a validar con contador fiscal
  properties: [
    {
      id: "merida-casona",
      name: "Casona Mérida",
      destination: "Mérida, Yucatán",
      shortDescription: "Casona restaurada en el centro histórico, con patio central y accesos a planta baja.",
      amenities: ["Acceso sin escalones", "Botón de emergencia", "Asistencia 24/7", "Restaurante"],
      accessibility: {
        stepFreeAccess: true,
        elevator: false,
        accessibleBathrooms: "Dos habitaciones",
        emergencyButtons: true,
        fallDetection: false,
        assistance247: true
      },
      accommodations: [
        { id: "st-1", name: "Habitación Patio", maxGuests: 2, beds: "1 cama queen", accessible: true, pricePerNight: 2400, includes: ["Desayuno", "Asistencia 24/7"] },
        { id: "st-2", name: "Suite Terraza", maxGuests: 3, beds: "1 cama king + sofá cama", accessible: false, pricePerNight: 3200, includes: ["Desayuno", "Asistencia 24/7"] }
      ],
      optionalServices: ["Private chef", "Traslados privados", "Sesiones individuales de bienestar"]
    },
    {
      id: "cancun-residencia",
      name: "Residencia Cancún",
      destination: "Cancún, Quintana Roo",
      shortDescription: "Residencia con terraza frente a la laguna y áreas comunes de convivencia.",
      amenities: ["Gimnasio adaptado", "Clases de yoga", "Shuttle a playa", "Coworking"],
      accessibility: {
        stepFreeAccess: true,
        elevator: true,
        accessibleBathrooms: "Todas las habitaciones",
        emergencyButtons: true,
        fallDetection: true,
        assistance247: true
      },
      accommodations: [
        { id: "cn-1", name: "Residencia Laguna", maxGuests: 2, beds: "1 cama king", accessible: true, pricePerNight: 3800, includes: ["Asistencia 24/7", "Acceso a gimnasio"] },
        { id: "cn-2", name: "Residencia Familiar", maxGuests: 4, beds: "2 camas queen", accessible: true, pricePerNight: 5200, includes: ["Asistencia 24/7", "Acceso a gimnasio"] }
      ],
      optionalServices: ["Private chef", "Excursiones", "Terapias y tratamientos"]
    }
  ],
  policies: {
    cancellation: "Política de cancelación de ejemplo: cancelación gratuita hasta 14 días antes de la llegada. Texto final por validar legalmente.",
    checkInFrom: "15:00",
    checkOutUntil: "12:00"
  },
  contact: {
    phoneDisplay: "+52 (000) 000 0000",
    phoneTel: "+520000000000",
    whatsappNumber: "520000000000",
    email: "hola@unwritten.example"
  }
};
