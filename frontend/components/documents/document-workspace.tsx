'use client'

import useSWR from 'swr'
import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CalendarDays, FileText, FileUp, Loader2, Sparkles, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { SignInGate } from '@/components/auth/require-auth'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/api/client'
import type { UserDocument } from '@/lib/api/types'
import { documentService } from '@/lib/services'
import { cn } from '@/lib/utils'

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 10 * 1024 * 1024

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function Uploader({ onUploaded }: { onUploaded: (doc: UserDocument) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [previewUrl, setPreviewUrl] = useState<string>()
  const [error, setError] = useState<string>()
  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!file) return setPreviewUrl(undefined)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function choose(f: File | undefined) {
    setError(undefined)
    if (!f) return
    if (!ACCEPTED_TYPES.includes(f.type)) return setError('Please choose a PDF, JPG, PNG or WEBP file.')
    if (f.size > MAX_BYTES) return setError('Files must be 10 MB or smaller.')
    setFile(f)
  }

  async function upload() {
    if (!file) return
    setPending(true)
    try {
      const doc = await documentService.upload(file)
      toast.success('Document uploaded.')
      setFile(undefined)
      if (inputRef.current) inputRef.current.value = ''
      onUploaded(doc)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  if (file && previewUrl) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon-lg" onClick={() => setFile(undefined)} aria-label="Remove file" disabled={pending}>
            <X />
          </Button>
        </div>
        <div className="overflow-hidden rounded-xl border bg-muted">
          {file.type === 'application/pdf' ? (
            <iframe src={previewUrl} title={`Preview of ${file.name}`} className="h-80 w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
            <img src={previewUrl} alt={`Preview of ${file.name}`} className="max-h-80 w-full object-contain" />
          )}
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button className="h-11 text-base" onClick={upload} disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileUp aria-hidden="true" />}
          {pending ? 'Uploading securely…' : 'Upload and explain'}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          choose(e.dataTransfer.files[0])
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/40',
          dragging ? 'border-primary bg-secondary' : 'border-input bg-muted/50 hover:border-primary',
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <FileUp className="size-6" aria-hidden="true" />
        </span>
        <span className="font-medium">Drop a document here, or tap to choose</span>
        <span className="text-sm text-muted-foreground">Legal notices, agreements, court orders · PDF or image, up to 10 MB</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])}
        />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

function Explanation({ documentId }: { documentId: string }) {
  const { data, error, isLoading, mutate } = useSWR(['documents/explanation', documentId], () =>
    documentService.getExplanation(documentId),
  )
  if (isLoading) return <LoadingState label="Reading your document and simplifying it…" className="py-16" />
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />
  if (!data) return null

  return (
    <article className="flex flex-col gap-5 rounded-2xl border bg-card p-5">
      <div className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          <Sparkles aria-hidden="true" /> {data.document_type}
        </Badge>
        <p className="leading-relaxed text-pretty">{data.summary}</p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Key points in simple words</h3>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed">
          {data.key_points.map((p) => (
            <li key={p} className="rounded-lg bg-muted px-3 py-2">
              {p}
            </li>
          ))}
        </ul>
      </div>
      {data.important_dates.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Important dates</h3>
          <ul className="flex flex-wrap gap-2">
            {data.important_dates.map((d) => (
              <li key={d.label} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                <span className="text-muted-foreground">{d.label}:</span>
                <time dateTime={d.date} className="font-medium">
                  {new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </time>
              </li>
            ))}
          </ul>
        </div>
      )}
      {data.cautions.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl bg-accent p-4 text-accent-foreground">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="size-4" aria-hidden="true" /> Be careful about
          </h3>
          <ul className="flex flex-col gap-1.5 text-sm leading-relaxed">
            {data.cautions.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

function DocumentsManager() {
  const { data, error, isLoading, mutate } = useSWR('documents/list', documentService.list)
  const [selectedId, setSelectedId] = useState<string>()

  async function remove(id: string) {
    try {
      await documentService.remove(id)
      if (selectedId === id) setSelectedId(undefined)
      await mutate()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const docs = data ?? []
  const selected = selectedId ?? docs[0]?.id

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col gap-4">
        <Uploader
          onUploaded={(doc) => {
            mutate()
            setSelectedId(doc.id)
          }}
        />
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />
        ) : docs.length > 0 ? (
          <ul className="flex flex-col divide-y rounded-xl border" aria-label="Your documents">
            {docs.map((d) => (
              <li key={d.id} className={cn('flex items-center gap-2 px-3 py-2', d.id === selected && 'bg-secondary')}>
                <button
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  aria-pressed={d.id === selected}
                  className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left"
                >
                  <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{d.filename}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatBytes(d.size_bytes)} · {d.status}
                    </span>
                  </span>
                </button>
                <Button variant="ghost" size="icon" onClick={() => remove(d.id)} aria-label={`Delete ${d.filename}`}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div>
        {selected ? (
          <Explanation key={selected} documentId={selected} />
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Your simplified explanation appears here"
            description="Upload a document to get a plain-language summary, key points, dates and things to be careful about."
            className="h-full justify-center"
          />
        )}
      </div>
    </div>
  )
}

export function DocumentWorkspace() {
  return (
    <section aria-labelledby="my-docs-heading" className="flex flex-col gap-4">
      <h2 id="my-docs-heading" className="text-lg font-semibold">
        Understand a document
      </h2>
      <SignInGate
        title="Sign in to upload documents"
        description="Your documents are private. We need an account to store them securely and explain them only to you."
      >
        <DocumentsManager />
      </SignInGate>
    </section>
  )
}
