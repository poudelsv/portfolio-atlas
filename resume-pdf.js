'use strict';

function initResumePdf(host) {
  const viewport = document.createElement('div');
  viewport.className = 'resume-document-viewport';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.hidden = true;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  viewport.append(canvas);
  host.append(status, viewport);

  let source;
  let label;
  let active = false;
  let loading;
  let renderTask;
  let renderId = 0;
  let library;

  async function render() {
    const id = ++renderId;
    renderTask?.cancel();
    if (loading) void loading.destroy().catch(() => {});
    canvas.hidden = true;
    status.textContent = 'Loading ' + label + ' PDF preview…';
    host.setAttribute('aria-busy', 'true');
    try {
      library ??= import('./vendor/pdfjs/pdf.min.mjs');
      const pdfjs = await library;
      if (id !== renderId) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdfjs/pdf.worker.min.mjs', location.href).href;
      loading = pdfjs.getDocument({url: source, isEvalSupported: false, useSystemFonts: true});
      const pdf = await loading.promise;
      const page = await pdf.getPage(1);
      if (id !== renderId) return;
      const base = page.getViewport({scale: 1});
      const scale = (window.devicePixelRatio || 1) >= 2 ? 3 : 2;
      const layout = page.getViewport({scale});
      const buffer = document.createElement('canvas');
      buffer.width = Math.ceil(base.width * scale);
      buffer.height = Math.ceil(base.height * scale);
      renderTask = page.render({canvas: buffer, viewport: layout});
      await renderTask.promise;
      if (id !== renderId) return;
      canvas.width = buffer.width;
      canvas.height = buffer.height;
      canvas.getContext('2d').drawImage(buffer, 0, 0);
      canvas.setAttribute('aria-label', 'Saurav Poudel résumé for ' + label);
      canvas.hidden = false;
      status.textContent = 'One-page PDF · ' + label;
    } catch {
      if (id !== renderId) return;
      status.textContent = 'The preview could not load. Use Download PDF to read the résumé.';
    } finally {
      if (id === renderId) host.setAttribute('aria-busy', 'false');
    }
  }

  const observer = new IntersectionObserver(entries => {
    if (!entries.some(item => item.isIntersecting)) return;
    observer.disconnect();
    active = true;
    if (source) render();
  }, {rootMargin: '450px'});
  observer.observe(host);

  return (url, name) => {
    source = url;
    label = name;
    if (active) render();
  };
}
