import { request } from './api';
import type { RockyMessage, RockyReply } from '../types/rockyIA';

/** Mensajes que acepta el backend por peticion (rockyia.MaxMessages). */
const MAX_MESSAGES = 40;

/** Largo maximo de un mensaje, en caracteres (rockyia.MaxTextLength). */
export const ROCKY_MAX_MESSAGE_LENGTH = 4000;

/**
 * POST /rocky-ia/messages: manda la conversacion (el ultimo mensaje es el de
 * la persona) y devuelve lo que responde Rocky, un agente LLM, con los mensajes
 * que le quedan hoy. Solo para premium: el backend responde 403 a los demas,
 * 429 si se acabo el cupo del dia y 503 si el modelo no contesto. El backend
 * no guarda conversaciones; se mandan los ultimos mensajes, que siempre
 * terminan en el de la persona.
 */
export function sendRockyMessage(conversation: RockyMessage[]): Promise<RockyReply> {
  return request<RockyReply>(
    '/rocky-ia/messages',
    { method: 'POST', body: JSON.stringify({ messages: conversation.slice(-MAX_MESSAGES) }) },
    false,
  );
}
