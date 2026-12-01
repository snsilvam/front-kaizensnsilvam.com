/** Quién escribió un mensaje del chat: la persona o Rocky. */
export type RockyRole = 'user' | 'assistant';

/**
 * Un mensaje del chat de Rocky IA. La conversación vive solo en la página:
 * no se guarda en ningún lado y se pierde al recargar.
 */
export interface RockyMessage {
  role: RockyRole;
  text: string;
}

/** Respuesta de POST /rocky-ia/messages. */
export interface RockyReply {
  reply: string;
  /** Mensajes que le quedan hoy a la persona (de 20, dia de Bogota). */
  remainingToday: number;
}
