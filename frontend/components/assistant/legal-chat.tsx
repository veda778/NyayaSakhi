'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, BookOpen, ExternalLink, RotateCcw, Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/api/client'
import type { ChatMessage } from '@/lib/api/types'
import { languages } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { legalAssistantService } from '@/lib/services'
import { cn } from '@/lib/utils'

const suggestions = [
  'My husband hits me. What legal protection do I have?',
  'My in-laws are demanding dowry. Is this illegal?',
  'How do I complain about sexual harassment at work?',
  'Can I claim maintenance after separation?',
  'The police refused to file my FIR. What can I do?',
]

const MAX_LENGTH = 2000

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <li className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      {!isUser && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Scale className="size-4" aria-hidden="true" />
        </span>
      )}
      <div className={cn('flex max-w-[85%] flex-col gap-3', isUser && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-line',
            isUser ? 'rounded-tr-sm bg-primary text-primary-foreground' : 'rounded-tl-sm bg-muted text-foreground',
          )}
        >
          <span className="sr-only">{isUser ? 'You said:' : 'NyayaSakhi said:'}</span>
          {message.content}
        </div>
        {!!message.citations?.length && (
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <BookOpen className="size-3.5" aria-hidden="true" />
              Legal sources
            </p>
            <ul className="flex flex-col gap-1.5">
              {message.citations.map((c) => (
                <li key={c.title + c.provision} className="text-sm">
                  {c.source_url ? (
                    <a
                      href={c.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      {c.title}
                      <ExternalLink className="size-3" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <span className="font-medium">{c.title}</span>
                  )}
                  <span className="text-muted-foreground"> — {c.provision}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </li>
  )
}

export function LegalChat() {
  const { language } = useI18n()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversationId, setConversationId] = useState<string>()
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const endRef = useRef<HTMLDivElement>(null)
  const languageName = languages.find((l) => l.code === language)?.name ?? 'English'

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, pending])

  async function send(text: string) {
    const content = text.trim().slice(0, MAX_LENGTH)
    if (!content || pending) return
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }
    setMessages((m) => [...m, userMessage])
    setInput('')
    setError(undefined)
    setPending(true)
    try {
      const res = await legalAssistantService.sendMessage({ conversation_id: conversationId, message: content, language })
      setConversationId(res.conversation_id)
      setMessages((m) => [...m, res.message])
    } catch (err) {
      setError(getErrorMessage(err))
      setInput(content)
      setMessages((m) => m.filter((msg) => msg.id !== userMessage.id))
    } finally {
      setPending(false)
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Enter' || e.shiftKey) return
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    e.preventDefault()
    send(input)
  }

  function newConversation() {
    setMessages([])
    setConversationId(undefined)
    setError(undefined)
  }

  return (
    <div className="flex min-h-[70dvh] flex-col overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Answering in <span className="font-medium text-foreground">{languageName}</span>
        </p>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={newConversation}>
            <RotateCcw aria-hidden="true" />
            New conversation
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-6" aria-live="polite">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center gap-6 py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Scale className="size-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="font-serif text-2xl font-semibold text-balance">What would you like to understand?</h2>
              <p className="leading-relaxed text-muted-foreground">
                Describe your situation in your own words. I will explain the relevant law and your options.
              </p>
            </div>
            <ul className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border bg-background px-4 py-2 text-left text-sm transition-colors hover:border-primary hover:bg-secondary"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="flex flex-col gap-6">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {pending && (
              <li className="flex gap-3" role="status">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Scale className="size-4" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-muted px-4 py-4">
                  <span className="sr-only">Looking up the relevant law…</span>
                  {[0, 150, 300].map((d) => (
                    <span
                      key={d}
                      className="size-2 animate-bounce rounded-full bg-primary/60"
                      style={{ animationDelay: `${d}ms` }}
                    />
                  ))}
                </div>
              </li>
            )}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t bg-background p-3 md:p-4">
        {error && (
          <p role="alert" className="mb-2 rounded-lg bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="flex items-end gap-2 rounded-xl border bg-background p-2 focus-within:ring-3 focus-within:ring-ring/40"
        >
          <label htmlFor="legal-question" className="sr-only">
            Your legal question
          </label>
          <textarea
            id="legal-question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={MAX_LENGTH}
            rows={1}
            placeholder="Type your question…"
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-base leading-relaxed outline-none placeholder:text-muted-foreground md:text-sm"
          />
          <Button type="submit" size="icon-lg" disabled={pending || !input.trim()} aria-label="Send question">
            <ArrowUp />
          </Button>
        </form>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Legal information, not legal advice. For your case, contact free legal aid at{' '}
          <a href="tel:15100" className="font-medium text-primary hover:underline">
            15100
          </a>
          .
        </p>
      </div>
    </div>
  )
}
