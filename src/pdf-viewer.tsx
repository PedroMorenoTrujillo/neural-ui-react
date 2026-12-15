'use client';
import { useNeuralConfig } from './config.js';

import { useEffect, useRef, useState, useId, type ReactNode } from 'react';
import type {
  PDFDocumentProxy,
  PDFDocumentLoadingTask,
  PDFWorker,
  RenderTask,
} from 'pdfjs-dist';
import { Button } from './button.js';
import { Input } from './input.js';
export type PdfViewerProps = {
  title: string;
  filename?: string;
  locale?: 'es' | 'en';
  onPageChange?: (page: number) => void;
  onLoadError?: (error: Error) => void;
} & (
  | { src: string; height?: number; source?: never; workerSrc?: never }
  | { source: Blob | Uint8Array; workerSrc: string; src?: never }
);
export function PdfViewer(props: PdfViewerProps) {
  if (props.src !== undefined) {
    if (!/^(?:https?:\/\/|blob:|\.?\.?\/)/i.test(props.src))
      throw Error('Use an HTTP, blob or relative PDF URL');
    return (
      <div className="neu-stack" style={{ width: '100%' }}>
        <a href={props.src} download={props.filename ?? true}>
          {props.title}
        </a>
        <object
          type="application/pdf"
          aria-label={props.title}
          data={props.src}
          width="100%"
          height={props.height ?? 400}
        >
          {props.title}
        </object>
      </div>
    );
  }
  return <DocumentViewer {...props} />;
}
type SourceProps = Extract<PdfViewerProps, { source: Blob | Uint8Array }>;
async function pageText(doc: PDFDocumentProxy, page: number) {
  const pdfPage = await doc.getPage(page);
  const text = await pdfPage.getTextContent();
  return text.items
    .map((i) => ('str' in i ? i.str : ''))
    .join(' ')
    .trim();
}
function DocumentViewer({
  source,
  workerSrc,
  title,
  filename = 'document.pdf',
  locale: localeProp,
  onPageChange,
  onLoadError,
}: SourceProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const es = locale === 'es',
    id = useId();
  const [documentState, ready] = useState<{
    pdf: PDFDocumentProxy;
    url: string;
  }>();
  const [error, fail] = useState(false),
    [number, page] = useState(1),
    [zoom, scale] = useState(100),
    [width, measure] = useState(0);
  const [text, describe] = useState(''),
    [query, edit] = useState(''),
    [search, show] = useState(false),
    [feedback, report] = useState('');
  const sheet = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    searchButton = useRef<HTMLButtonElement>(null),
    field = useRef<HTMLInputElement>(null),
    epoch = useRef(0);
  const printFrame = useRef<HTMLIFrameElement>(null);
  const callbacks = useRef({ onPageChange, onLoadError });
  useEffect(() => {
    callbacks.current = { onPageChange, onLoadError };
  }, [onPageChange, onLoadError]);
  const count = error ? 0 : (documentState?.pdf.numPages ?? 0);
  function errorMessage(reason: unknown) {
    fail(true);
    callbacks.current.onLoadError?.(
      reason instanceof Error ? reason : new Error('PDF loading failed'),
    );
  }
  useEffect(() => {
    let current = true,
      task: PDFDocumentLoadingTask | undefined,
      worker: PDFWorker | undefined,
      port: Worker | undefined,
      href: string | undefined;
    ready(undefined);
    fail(false);
    page(1);
    scale(100);
    edit('');
    report('');
    show(false);
    describe('');
    async function open() {
      const url = new URL(workerSrc, document.baseURI);
      if (
        !workerSrc ||
        url.origin !== location.origin ||
        !['https:', 'http:'].includes(url.protocol)
      )
        throw Error('The PDF worker must use a same-origin HTTP URL.');
      const lib = await import('pdfjs-dist');
      const bytes =
        source instanceof Blob
          ? new Uint8Array(await source.arrayBuffer())
          : new Uint8Array(source);
      if (!current) return;
      href = URL.createObjectURL(
        new Blob([bytes.slice()], { type: 'application/pdf' }),
      );
      port = new Worker(url, { type: 'module' });
      port.onerror = () => {
        if (current) errorMessage(Error('PDF worker failed'));
      };
      worker = lib.PDFWorker.create({ port });
      task = lib.getDocument({
        data: bytes,
        worker,
        enableXfa: false,
        useWorkerFetch: false,
        useSystemFonts: true,
      });
      task.onPassword = () => {
        if (current) {
          errorMessage(Error('Password required'));
          void task?.destroy();
        }
      };
      const pdf = await task.promise;
      if (current) ready({ pdf, url: href });
    }
    void open().catch((e) => {
      if (current) errorMessage(e);
    });
    return () => {
      current = false;
      epoch.current++;
      printFrame.current?.remove();
      printFrame.current = null;
      if (href) URL.revokeObjectURL(href);
      function release() {
        worker?.destroy();
        port?.terminate();
      }
      if (task) void task.destroy().then(release, release);
      else release();
    };
  }, [source, workerSrc]);
  useEffect(() => {
    if (!sheet.current || !count) return;
    const watcher = new ResizeObserver(([entry]) => {
      if (entry) measure(Math.floor(entry.contentRect.width));
    });
    watcher.observe(sheet.current);
    return () => watcher.disconnect();
  }, [count]);
  useEffect(() => {
    if (count) callbacks.current.onPageChange?.(number);
  }, [number, count]);
  useEffect(() => {
    if (!documentState || error || !width || !canvas.current) return;
    const surface = canvas.current,
      pdf = documentState.pdf;
    let current = true,
      drawing: RenderTask | undefined;
    async function render() {
      const p = await pdf.getPage(number);
      if (!current) return;
      const { width: w, height: h } = p.getViewport({ scale: 1 });
      const viewport = p.getViewport({
        scale: Math.min(
          (((width * zoom) / 100) * Math.min(devicePixelRatio, 2)) / w,
          4096 / Math.max(w, h),
        ),
      });
      surface.width = Math.ceil(viewport.width);
      surface.height = Math.ceil(viewport.height);
      drawing = p.render({ canvas: surface, viewport });
      const [, content] = await Promise.all([
        drawing.promise,
        pageText(pdf, number),
      ]);
      if (current) describe(content);
    }
    void render().catch((e) => {
      if (current) errorMessage(e);
    });
    return () => {
      current = false;
      drawing?.cancel();
    };
  }, [documentState, error, width, number, zoom]);
  useEffect(() => {
    if (search) field.current?.focus();
  }, [search]);
  function navigate(next: number) {
    epoch.current++;
    report('');
    if (number !== next) {
      describe('');
      page(next);
      sheet.current?.scrollTo(0, 0);
    }
  }
  async function find() {
    if (!documentState || !query.trim()) return;
    const request = ++epoch.current;
    report(es ? 'Buscando…' : 'Searching…');
    try {
      for (let step = 1; step <= count; step++) {
        const candidate = ((number - 1 + step) % count) + 1;
        const content = await pageText(documentState.pdf, candidate);
        if (request !== epoch.current) return;
        if (content.toLowerCase().includes(query.trim().toLowerCase())) {
          navigate(candidate);
          report(
            (es ? 'Coincidencia en la página ' : 'Match on page ') + candidate,
          );
          return;
        }
      }
      report(es ? 'Sin coincidencias' : 'No matches');
    } catch (e) {
      if (request === epoch.current) errorMessage(e);
    }
  }
  function print() {
    if (!documentState || !count) return;
    printFrame.current?.remove();
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = title;
    frame.src = documentState.url;
    frame.onload = () => frame.contentWindow?.print();
    printFrame.current = frame;
    document.body.append(frame);
  }
  const toolIcons = {
    search: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" />
      </svg>
    ),
    download: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
      </svg>
    ),
    print: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1" />
      </svg>
    ),
    previous: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="m15 6-6 6 6 6" />
      </svg>
    ),
    next: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="m9 6 6 6-6 6" />
      </svg>
    ),
    minus: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M5 12h14" />
      </svg>
    ),
    add: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M5 12h14M12 5v14" />
      </svg>
    ),
  };
  const tool = (
    name: string,
    icon: keyof typeof toolIcons,
    action: () => void,
    disabled = false,
  ): ReactNode => (
    <Button
      className="tool"
      size="sm"
      variant="ghost"
      tone="neutral"
      title={name}
      aria-label={name}
      disabled={disabled || !count}
      onClick={action}
    >
      {toolIcons[icon]}
    </Button>
  );
  return (
    <section
      className="neu-pdf-viewer"
      aria-label={title}
      aria-busy={!count && !error}
    >
      <header>
        <span className="filename" title={filename}>
          {filename}
        </span>
        <Button
          ref={searchButton}
          className="tool"
          size="sm"
          variant="ghost"
          tone="neutral"
          aria-label={es ? 'Buscar en PDF' : 'Search PDF'}
          aria-expanded={search}
          disabled={!count}
          onClick={() => show(!search)}
        >
          {toolIcons.search}
        </Button>
        {count && documentState ? (
          <a
            className="tool neu-button neu-button--sm neu-button--neutral neu-button--ghost"
            download={filename}
            href={documentState.url}
            aria-label={es ? 'Descargar PDF' : 'Download PDF'}
          >
            {toolIcons.download}
          </a>
        ) : (
          tool(es ? 'Descargar PDF' : 'Download PDF', 'download', () => {})
        )}
        {tool(es ? 'Imprimir' : 'Print', 'print', print)}
      </header>
      {search && (
        <div
          className="search"
          role="search"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              epoch.current++;
              report('');
              show(false);
              searchButton.current?.focus();
            }
          }}
        >
          <Input
            ref={field}
            label={es ? 'Texto' : 'Text'}
            value={query}
            onChange={(e) => {
              epoch.current++;
              report('');
              edit(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void find();
              }
            }}
          />
          <Button disabled={!query.trim()} onClick={() => void find()}>
            {es ? 'Buscar' : 'Find'}
          </Button>
        </div>
      )}
      {feedback && <span role="status">{feedback}</span>}
      {error ? (
        <span role="alert">
          {es ? 'No se pudo mostrar el PDF.' : 'Could not display the PDF.'}
        </span>
      ) : !count ? (
        <span role="status">{es ? 'Cargando…' : 'Loading…'}</span>
      ) : (
        <div
          className="sheet"
          ref={sheet}
          role="region"
          aria-label={(es ? 'Página ' : 'Page ') + number}
          tabIndex={0}
          aria-describedby={id}
        >
          <canvas
            ref={canvas}
            aria-hidden="true"
            style={{ width: zoom + '%' }}
          />
          <span id={id} className="neu-pdf-viewer__text">
            {text}
          </span>
        </div>
      )}
      <footer>
        <div className="group">
          {tool(
            es ? 'Página anterior' : 'Previous page',
            'previous',
            () => navigate(number - 1),
            number <= 1,
          )}
          <span aria-live="polite" aria-atomic="true">
            {count ? number : 0} / {count}
          </span>
          {tool(
            es ? 'Página siguiente' : 'Next page',
            'next',
            () => navigate(number + 1),
            number >= count,
          )}
        </div>
        <div className="group">
          {tool(
            es ? 'Reducir' : 'Zoom out',
            'minus',
            () => scale(zoom - 25),
            zoom <= 50,
          )}
          <span aria-live="polite">{zoom}%</span>
          {tool(
            es ? 'Ampliar' : 'Zoom in',
            'add',
            () => scale(zoom + 25),
            zoom >= 250,
          )}
        </div>
      </footer>
    </section>
  );
}
