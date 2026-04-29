/*
  File: js/chatbot.js
  Purpose: Floating "Scoop Bot" chat widget shared across every page of
           the Super Ice Creams wireframe portal. Injects its own markup,
           handles open/close, message send, persists the conversation in
           localStorage, and forwards user prompts to an AWS Bedrock-backed
           API for real LLM replies.
*/

(function () {
  'use strict';

  // ---------- Configuration ----------
  // AWS Bedrock-fronting API. Adjust endpoint / defaults here.
  // SECURITY NOTE: anything in this file is visible to anyone who opens
  // browser DevTools. For production, keep secrets in API Gateway /
  // Lambda and lock the endpoint with a usage plan + auth (Cognito,
  // signed requests, referrer restrictions, etc.). Do NOT paste a
  // long-lived API key here.
  var API_ENDPOINT  = 'https://mfobabs5n0.execute-api.us-east-2.amazonaws.com/dev/ask';
  var API_KEY       = '';     // optional: set to send as 'x-api-key' header
  var MAX_TOKENS    = 200;
  var TEMPERATURE   = 0.3;
  var REQUEST_TIMEOUT_MS = 30000;

  var STORAGE_KEY = 'sic.chatHistory';
  var MAX_HISTORY = 200; // safety cap to keep storage small

  // ---------- API call ----------
  /**
   * POST the user's prompt to the configured Bedrock endpoint and
   * resolve with the assistant's text reply. Rejects on network error,
   * non-2xx status, timeout, or unrecognized response shape.
   */
  function askBedrock(prompt) {
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timeoutId = controller && setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);

    var headers = { 'Content-Type': 'application/json' };
    if (API_KEY) headers['x-api-key'] = API_KEY;

    var fetchOpts = {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        prompt: prompt,
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE
      })
    };
    if (controller) fetchOpts.signal = controller.signal;

    return fetch(API_ENDPOINT, fetchOpts)
      .then(function (res) {
        if (timeoutId) clearTimeout(timeoutId);
        if (!res.ok) {
          return res.text().then(function (body) {
            var err = new Error('Bedrock API ' + res.status + ': ' + (body || res.statusText));
            err.status = res.status;
            throw err;
          });
        }
        return res.json();
      })
      .then(function (data) {
        return extractReplyText(data);
      })
      .catch(function (err) {
        if (timeoutId) clearTimeout(timeoutId);
        throw err;
      });
  }

  /**
   * Pull the assistant's reply text from the response. The API returns
   * the reply in the `output_text` field.
   */
  function extractReplyText(data) {
    if (data && typeof data.output_text === 'string') {
      return data.output_text.trim();
    }
    return '';
  }

  // ---------- Persistence ----------
  function loadHistory() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }
  function saveHistory(history) {
    try {
      var trimmed = history.slice(-MAX_HISTORY);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch (e) { /* storage full or disabled — ignore */ }
  }

  // ---------- DOM helpers ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // ---------- Markup injection ----------
  function injectMarkup() {
    var root = document.createElement('div');
    root.className = 'chatbot';
    root.innerHTML = [
      '<button type="button" class="chatbot__toggle" aria-expanded="false" aria-controls="chatbot-panel" aria-label="Open chat">',
      '  <svg width="24" height="24" viewBox="0 0 24 24" focusable="false" aria-hidden="true">',
      '    <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 4V6a1 1 0 0 1 1-1z" fill="#fff"/>',
      '    <circle cx="9"  cy="11" r="1.3" fill="#7A2A44"/>',
      '    <circle cx="12" cy="11" r="1.3" fill="#7A2A44"/>',
      '    <circle cx="15" cy="11" r="1.3" fill="#7A2A44"/>',
      '  </svg>',
      '</button>',
      '<section id="chatbot-panel" class="chatbot__panel" role="dialog" aria-label="Scoop Bot chat" aria-hidden="true">',
      '  <header class="chatbot__header">',
      '    <span class="chatbot__title">Scoop Bot</span>',
      '    <div class="chatbot__header-actions">',
      '      <button type="button" class="chatbot__clear" title="Clear chat">Clear</button>',
      '      <button type="button" class="chatbot__close" aria-label="Close chat">&times;</button>',
      '    </div>',
      '  </header>',
      '  <div class="chatbot__log" role="log" aria-live="polite" aria-relevant="additions"></div>',
      '  <form class="chatbot__form" autocomplete="off">',
      '    <label class="visually-hidden" for="chatbot-input">Type a message</label>',
      '    <input id="chatbot-input" class="chatbot__input" type="text" placeholder="Ask me about our flavors…" maxlength="500" />',
      '    <button type="submit" class="chatbot__send">Send</button>',
      '  </form>',
      '</section>'
    ].join('');
    document.body.appendChild(root);
    return root;
  }

  // ---------- Rendering ----------

  /** Escape HTML special characters so user/LLM text can't inject markup. */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Allow only http(s) URLs in markdown links. */
  function safeUrl(url) {
    return /^https?:\/\//i.test(url) ? url : '#';
  }

  /**
   * Convert a small, safe subset of Markdown to HTML for bot replies.
   * The input is HTML-escaped first; only recognized patterns are then
   * promoted to tags. Supports: fenced + inline code, bold, italic,
   * links, ordered/unordered lists, paragraphs and line breaks.
   */
  function formatMarkdown(text) {
    if (!text) return '';

    // 1. Pull out fenced code blocks first so their contents aren't
    //    further transformed. Replace with placeholders, restore later.
    var codeBlocks = [];
    text = text.replace(/```([\s\S]*?)```/g, function (_m, code) {
      codeBlocks.push('<pre class="chatbot__code"><code>' + escapeHtml(code.replace(/^\n/, '').replace(/\n$/, '')) + '</code></pre>');
      return '\u0000CB' + (codeBlocks.length - 1) + '\u0000';
    });

    // 2. Escape the rest of the text so nothing else can inject HTML.
    text = escapeHtml(text);

    // 3. Inline code spans.
    text = text.replace(/`([^`\n]+)`/g, '<code class="chatbot__code-inline">$1</code>');

    // 4. Links: [label](url)
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_m, label, url) {
      return '<a href="' + escapeHtml(safeUrl(url)) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    });

    // 5. Bold then italic. Bold first so **x** doesn't get clipped by *x*.
    text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?;:]|$)/g, '$1<em>$2</em>');
    text = text.replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?;:]|$)/g, '$1<em>$2</em>');

    // 6. Lists. Group consecutive list lines into <ul>/<ol> blocks.
    var lines = text.split('\n');
    var out = [];
    var listType = null;       // 'ul' | 'ol' | null
    function closeList() {
      if (listType) { out.push('</' + listType + '>'); listType = null; }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var ulMatch = /^\s*[-*]\s+(.*)$/.exec(line);
      var olMatch = /^\s*\d+\.\s+(.*)$/.exec(line);
      if (ulMatch) {
        if (listType !== 'ul') { closeList(); out.push('<ul>'); listType = 'ul'; }
        out.push('<li>' + ulMatch[1] + '</li>');
      } else if (olMatch) {
        if (listType !== 'ol') { closeList(); out.push('<ol>'); listType = 'ol'; }
        out.push('<li>' + olMatch[1] + '</li>');
      } else {
        closeList();
        out.push(line);
      }
    }
    closeList();
    text = out.join('\n');

    // 7. Paragraphs (blank-line separated) + single newline -> <br>.
    var paragraphs = text.split(/\n{2,}/).map(function (block) {
      block = block.trim();
      if (!block) return '';
      // Don't wrap blocks that are already top-level block elements.
      if (/^<(ul|ol|pre)[\s>]/i.test(block)) return block;
      return '<p>' + block.replace(/\n/g, '<br>') + '</p>';
    });
    text = paragraphs.filter(Boolean).join('');

    // 8. Restore fenced code block placeholders.
    text = text.replace(/\u0000CB(\d+)\u0000/g, function (_m, idx) {
      return codeBlocks[Number(idx)] || '';
    });

    return text;
  }

  function renderMessage(log, msg) {
    var row = el('div', 'chatbot__msg chatbot__msg--' + msg.role);
    var bubble = el('div', 'chatbot__bubble');
    if (msg.role === 'bot') {
      // Bot replies render formatted markdown (escaped first).
      bubble.innerHTML = formatMarkdown(msg.text);
    } else {
      // User messages stay strictly plain text.
      bubble.textContent = msg.text;
    }
    row.appendChild(bubble);
    log.appendChild(row);
  }

  function renderAll(log, history) {
    log.textContent = '';
    if (history.length === 0) {
      renderMessage(log, {
        role: 'bot',
        text: 'Hi! I\'m Scoop Bot — ask me about our menu, recipes, or how to suggest a new flavor.'
      });
      return;
    }
    history.forEach(function (m) { renderMessage(log, m); });
  }

  function scrollToBottom(log) {
    log.scrollTop = log.scrollHeight;
  }

  function showTyping(log) {
    var row = el('div', 'chatbot__msg chatbot__msg--bot chatbot__msg--typing');
    var bubble = el('div', 'chatbot__bubble');
    bubble.innerHTML = '<span class="chatbot__dot"></span><span class="chatbot__dot"></span><span class="chatbot__dot"></span>';
    row.appendChild(bubble);
    log.appendChild(row);
    scrollToBottom(log);
    return row;
  }

  // ---------- Wire-up ----------
  function init() {
    var root   = injectMarkup();
    var toggle = root.querySelector('.chatbot__toggle');
    var panel  = root.querySelector('.chatbot__panel');
    var closeB = root.querySelector('.chatbot__close');
    var clearB = root.querySelector('.chatbot__clear');
    var log    = root.querySelector('.chatbot__log');
    var form   = root.querySelector('.chatbot__form');
    var input  = root.querySelector('.chatbot__input');

    var history = loadHistory();
    renderAll(log, history);

    function openPanel() {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      scrollToBottom(log);
      // Defer focus until the open transition starts.
      setTimeout(function () { input.focus(); }, 50);
    }
    function closePanel() {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }

    toggle.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) closePanel();
      else openPanel();
    });
    closeB.addEventListener('click', closePanel);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        closePanel();
      }
    });

    clearB.addEventListener('click', function () {
      history = [];
      saveHistory(history);
      renderAll(log, history);
    });

    var sendBtn = form.querySelector('.chatbot__send');

    function setBusy(busy) {
      input.disabled = busy;
      if (sendBtn) sendBtn.disabled = busy;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = (input.value || '').trim();
      if (!text) return;

      var userMsg = { role: 'user', text: text, t: Date.now() };
      history.push(userMsg);
      renderMessage(log, userMsg);
      saveHistory(history);
      input.value = '';
      scrollToBottom(log);

      var typingRow = showTyping(log);
      setBusy(true);

      askBedrock(text)
        .then(function (replyText) {
          if (typingRow && typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
          var botMsg = {
            role: 'bot',
            text: replyText || 'I received an empty response. Please try again.',
            t: Date.now()
          };
          history.push(botMsg);
          renderMessage(log, botMsg);
          saveHistory(history);
          scrollToBottom(log);
        })
        .catch(function (err) {
          if (typingRow && typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
          // Log full error for debugging; show friendly bubble.
          if (window.console && console.error) console.error('Chatbot API error:', err);
          var friendly =
            (err && err.name === 'AbortError')
              ? 'The assistant took too long to respond. Please try again.'
              : 'I had trouble reaching the assistant. Please try again in a moment.';
          var errMsg = { role: 'bot', text: friendly, t: Date.now(), error: true };
          renderMessage(log, errMsg);
          // Intentionally NOT persisting error bubbles to history.
          scrollToBottom(log);
        })
        .then(function () {
          setBusy(false);
          input.focus();
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
