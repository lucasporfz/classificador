'use strict';

importScripts(
  'stats.js',
  'mob-element-mods.js',
  'mob-element-mods-post-2026-06-16.js',
  'mob-element-mods-post-2026-08-25.js',
  'unified-session-context.js',
  'unified-formulas.js',
  'unified-parsing.js',
  'unified-setup-inference.js',
  'unified-validation.js',
  'unified-turn-resolution.js',
  'unified-classification-engine.js',
  'unified-main.js'
);

const CONTEXT_FIELDS_FOR_UI = ['combatMasteryLadder', 'omegaSetup', 'alphaSetup'];

function forPostMessage(compat) {
  const unified = compat && compat.unifiedSource;
  if (!unified || !unified._context) return compat;
  const context = {};
  for (const field of CONTEXT_FIELDS_FOR_UI) context[field] = unified._context[field];
  return Object.assign({}, compat, {
    unifiedSource: Object.assign({}, unified, { _context: context }),
  });
}

self.onmessage = function(event) {
  const message = event.data || {};
  try {
    postMessage({ type: 'progress', phase: 'classifying' });
    const result = self.classifyWithLocalChat(message.serverText, message.localText, message.opts || {});
    postMessage({ type: 'done', result: forPostMessage(result) });
  } catch (err) {
    postMessage({ type: 'error', message: (err && err.message) || String(err) });
  }
};

postMessage({ type: 'progress', phase: 'ready' });
