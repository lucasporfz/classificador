(function(root) {
  'use strict';

  const WORKER_URL = 'js/unified-worker.js';

  function cancelledError() {
    const err = new Error('classification_cancelled');
    err.cancelled = true;
    return err;
  }

  function classify(serverText, localText, opts, handlers) {
    const onProgress = (handlers && handlers.onProgress) || function() {};
    let worker = null;
    let settled = false;
    let cancelled = false;
    let reject = null;

    const promise = new Promise((resolvePromise, rejectPromise) => {
      reject = rejectPromise;

      const finish = fn => { settled = true; fn(); };

      const runOnMainThread = () => {
        onProgress({ phase: 'main_thread' });
        root.requestAnimationFrame(() => setTimeout(() => {
          if (cancelled) return;
          try {
            const result = root.classifyWithLocalChat(serverText, localText, opts || {});
            finish(() => resolvePromise(result));
          } catch (err) {
            finish(() => rejectPromise(err));
          }
        }, 0));
      };

      const disposeWorker = () => {
        if (!worker) return;
        try { worker.terminate(); } catch (_err) { }
        worker = null;
      };

      try {
        worker = new root.Worker(WORKER_URL);
      } catch (_err) {
        worker = null;
      }
      if (!worker) return runOnMainThread();

      worker.onmessage = event => {
        const message = event.data || {};
        if (message.type === 'progress') { onProgress(message); return; }
        disposeWorker();
        if (message.type === 'done') finish(() => resolvePromise(message.result));
        else finish(() => rejectPromise(new Error(message.message || 'worker_failed')));
      };

      worker.onerror = event => {
        if (settled || cancelled) return;
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        disposeWorker();
        runOnMainThread();
      };

      worker.postMessage({ serverText, localText, opts: opts || {} });
    });

    return {
      promise,
      usesWorker() { return !!worker; },
      cancel() {
        if (settled || cancelled) return false;
        cancelled = true;
        settled = true;
        if (worker) {
          try { worker.terminate(); } catch (_err) { }
          worker = null;
        }
        reject(cancelledError());
        return true;
      },
    };
  }

  root.ClassifyPort = Object.freeze({ classify, WORKER_URL });
})(typeof globalThis !== 'undefined' ? globalThis : window);
