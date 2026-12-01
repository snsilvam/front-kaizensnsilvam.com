import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Crown, LayoutGrid, LogOut, SendHorizontal } from 'lucide-react';
import { isPremium } from '../auth/AuthContext';
import { useAuth } from '../auth/useAuth';
import { PathMark, PathSwitcher } from '../components/PathSwitcher';
import { UserAvatar } from '../components/UserAvatar';
import { Button, buttonVariants } from '../components/ui/button';
import { CHOOSER_PATH } from '../lib/paths';
import { cn } from '../lib/utils';
import { ApiError } from '../services/api';
import { firstNameOf } from '../services/format';
import { ROCKY_MAX_MESSAGE_LENGTH, sendRockyMessage } from '../services/rockyIA';
import type { RockyMessage } from '../types/rockyIA';

const UNAVAILABLE = 'Rocky no responde ahora. Intenta de nuevo en un momento.';
const NOT_PREMIUM = 'Rocky IA es solo para usuarios premium. Si acabas de recibir el acceso, recarga la página.';
const INVALID = 'Ese mensaje no se pudo enviar. Revisa que no esté vacío ni sea demasiado largo.';
const DAILY_LIMIT = 'Ya usaste tus mensajes de hoy con Rocky. Vuelve mañana.';

/** Traduce el error del backend a un mensaje para la persona. */
function messageOf(error: unknown): string {
  if (error instanceof ApiError && error.status === 403) return NOT_PREMIUM;
  if (error instanceof ApiError && error.status === 400) return INVALID;
  if (error instanceof ApiError && error.status === 429) return DAILY_LIMIT;
  return UNAVAILABLE;
}

/**
 * Rocky IA: un chat general y nada más, solo para usuarios premium. El
 * backend responde POST /rocky-ia/messages con un agente LLM (Gemini), vuelve
 * a revisar el plan en cada mensaje y limita los mensajes por día.
 *
 * Ocupa la pantalla como cualquier chat: header arriba, los mensajes con su
 * propio scroll y el campo de texto siempre abajo. La conversación vive solo
 * aquí y se pierde al recargar.
 */
export function RockyIA() {
  const { user, signOut } = useAuth();
  const name = firstNameOf(user?.displayName, user?.email);
  const premium = isPremium(user);
  const [messages, setMessages] = useState<RockyMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState('');
  // null hasta la primera respuesta: el backend es quien lleva la cuenta.
  const [remaining, setRemaining] = useState<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages, waiting]);

  async function send() {
    const text = draft.trim();
    if (!text || waiting) return;

    const conversation: RockyMessage[] = [...messages, { role: 'user', text }];
    setMessages(conversation);
    setDraft('');
    setError('');
    setWaiting(true);
    // Dentro del gesto del usuario: en el movil el teclado sigue abierto.
    inputRef.current?.focus();

    try {
      const result = await sendRockyMessage(conversation);
      setMessages([...conversation, { role: 'assistant', text: result.reply }]);
      setRemaining(result.remainingToday);
    } catch (err) {
      // El mensaje vuelve al campo para reintentarlo.
      setMessages(messages);
      setDraft(text);
      setError(messageOf(err));
    } finally {
      setWaiting(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send();
  }

  return (
    <div className="rocky-theme flex h-dvh flex-col">
      <header className="relative isolate w-full shrink-0 overflow-hidden bg-[#1c1917] bg-[radial-gradient(120%_150%_at_85%_-40%,rgba(251,191,36,0.24)_0%,rgba(251,191,36,0)_58%)]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span className="inline-flex min-w-0 items-center gap-3">
            <PathMark path="rocky-ia" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="text-base font-bold tracking-[0.2em] whitespace-nowrap text-[#fafaf9]">ROCKY IA</span>
              <span className="mt-1 truncate text-[0.62rem] font-semibold tracking-[0.22em] text-[#fbbf24] uppercase">
                Chat general
              </span>
            </span>
          </span>

          <div className="flex items-center gap-2">
            <PathSwitcher current="rocky-ia" tone="roca" />

            {/* En movil no cabe junto al titulo sin partir el header en dos filas. */}
            <span className="hidden place-items-center rounded-full p-0.5 ring-1 ring-[#fbbf24]/50 sm:grid">
              <UserAvatar />
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-[#fafaf9]/15 bg-[#fafaf9]/5 text-[#fafaf9]/70 hover:border-destructive/60 hover:bg-destructive/20 hover:text-[#fafaf9]"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              onClick={signOut}
            >
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6">
          <h1 className="sr-only">Rocky IA</h1>

          {!premium ? (
            <div className="my-auto flex flex-col items-center py-10 text-center">
              <span
                aria-hidden="true"
                className="grid size-12 place-items-center rounded-full bg-[#fbbf24] text-[#1c1917] shadow-lg shadow-[#fbbf24]/30"
              >
                <Crown className="size-6" />
              </span>
              <p className="mt-5 text-2xl font-bold tracking-tight">Rocky IA es premium</p>
              <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                {name ? `${name}, tu` : 'Tu'} cuenta todavía no tiene el plan premium. Cuando lo tenga, aquí podrás
                hablar con Rocky; si acabas de recibirlo, recarga la página.
              </p>
              <a href={CHOOSER_PATH} className={cn(buttonVariants({ size: 'lg' }), 'mt-6 no-underline')}>
                <LayoutGrid aria-hidden="true" />
                Volver a los caminos
              </a>
            </div>
          ) : messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center py-10 text-center">
              <PathMark path="rocky-ia" size="lg" />
              <p className="mt-5 text-2xl font-bold tracking-tight">
                {name ? `Hola, ${name}.` : 'Hola.'} Soy Rocky.
              </p>
              <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                Pregúntame lo que quieras: ideas, dudas, un plan para tu día. Todavía no veo tus datos de Kaizen.
              </p>
            </div>
          ) : (
            <ol className="grid gap-4" aria-live="polite">
              {messages.map((message, index) =>
                message.role === 'user' ? (
                  <li
                    key={index}
                    className="ml-10 max-w-[85%] justify-self-end rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap text-primary-foreground"
                  >
                    {message.text}
                  </li>
                ) : (
                  <li key={index} className="mr-10 flex max-w-[85%] items-start gap-2.5">
                    <PathMark path="rocky-ia" />
                    <p className="min-w-0 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-2.5 text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap text-card-foreground">
                      {message.text}
                    </p>
                  </li>
                ),
              )}
            </ol>
          )}

          {waiting && (
            <p role="status" className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground">
              <PathMark path="rocky-ia" />
              <span className="animate-pulse">Rocky está escribiendo…</span>
            </p>
          )}

          <div ref={endRef} />
        </div>
      </main>

      {premium && (
        <footer className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            {error && (
              <p role="alert" className="mb-2 rounded-xl bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}

            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <label htmlFor="rocky-message" className="sr-only">
                Tu mensaje para Rocky
              </label>
              <textarea
                ref={inputRef}
                id="rocky-message"
                rows={1}
                maxLength={ROCKY_MAX_MESSAGE_LENGTH}
                value={draft}
                placeholder="Escribe un mensaje…"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  // Enter envia; Shift+Enter hace salto de linea.
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void send();
                  }
                }}
                className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-card px-4 py-2.5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 sm:text-sm"
              />
              <Button
                type="submit"
                size="icon-lg"
                className="size-11 rounded-full"
                aria-label="Enviar mensaje"
                disabled={waiting || !draft.trim()}
              >
                <SendHorizontal aria-hidden="true" />
              </Button>
            </form>

            {remaining !== null && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {remaining === 1 ? 'Te queda 1 mensaje hoy' : `Te quedan ${remaining} mensajes hoy`}
              </p>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
