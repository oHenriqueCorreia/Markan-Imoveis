/* Ícones de linha (24x24, traço 1.5). Uso: icone('cama') */
const P = {
  cama: '<path d="M3 18v-7.5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5V18M3 15h18M3 18v1.5M21 18v1.5M6 9V6.5A1.5 1.5 0 0 1 7.5 5h9A1.5 1.5 0 0 1 18 6.5V9"/>',
  banho: '<path d="M4 12h16v2.5A4.5 4.5 0 0 1 15.5 19h-7A4.5 4.5 0 0 1 4 14.5V12ZM6 12V5.5a2 2 0 0 1 3.7-1M7 19l-1 2M17 19l1 2"/>',
  area: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  carro: '<path d="M5 16.5h14M5 16.5V12l1.6-4.2A1.5 1.5 0 0 1 8 6.8h8a1.5 1.5 0 0 1 1.4 1L19 12v4.5M5 16.5V19M19 16.5V19M5 12h14M7.5 14.2h.01M16.5 14.2h.01"/>',
  ondas: '<path d="M3 9c1.5 0 1.5-1.5 3-1.5S7.5 9 9 9s1.5-1.5 3-1.5S13.5 9 15 9s1.5-1.5 3-1.5S19.5 9 21 9M3 14c1.5 0 1.5-1.5 3-1.5S7.5 14 9 14s1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5M3 19c1.5 0 1.5-1.5 3-1.5S7.5 19 9 19s1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5"/>',
  medida: '<path d="M3.5 16.5 16.5 3.5l4 4-13 13-4-4ZM7 13l1.5 1.5M10 10l2 2M13 7l1.5 1.5"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  telefone: '<path d="M8.2 3.8 6 4.2A2 2 0 0 0 4.4 6.4C5.2 13.6 10.4 18.8 17.6 19.6a2 2 0 0 0 2.2-1.6l.4-2.2a1 1 0 0 0-.6-1.1l-3-1.3a1 1 0 0 0-1.1.2l-1.4 1.4a11 11 0 0 1-5-5l1.4-1.4a1 1 0 0 0 .2-1.1L9.3 4.4a1 1 0 0 0-1.1-.6Z"/>',
  email: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
  anterior: '<path d="M14.5 6 8.5 12l6 6"/>',
  proximo: '<path d="m9.5 6 6 6-6 6"/>',
  pausar: '<path d="M9 6v12M15 6v12"/>',
  tocar: '<path d="M8 5.5v13l10-6.5-10-6.5Z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  mapa: '<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2ZM9 4.5v13M15 6.5v13"/>',
  conversa: '<path d="M4 5.5h16v10H10l-4 3.5v-3.5H4v-10Z"/><path d="M8 10h8M8 12.8h5"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  aperto: '<path d="m11 7.5-2.5-2L3 9.5l5 6.5 1.5-1M13 6.5l2.5-1L21 9.5l-4.5 6L13 18.5l-4-3.5M13 6.5 9.5 9.5a1.4 1.4 0 0 0 2 2l2-1.5 3.5 3.5"/>',
  documento: '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5Z"/><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/>',
  balanca: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0L5 7ZM19 7l-2.5 6a2.5 2.5 0 0 0 5 0L19 7Z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
  facebook: '<path d="M14.5 21v-7.5H17l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.5V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.4H9v3h2.5V21"/>',
  casa: '<path d="M4 11 12 4.5 20 11M6 9.5V19.5h12V9.5M10 19.5v-5.5h4v5.5"/>',
  calendario: '<rect x="4" y="5.5" width="16" height="14" rx="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8.5 14.5l2.3 2.2 4.7-4.4"/>',
  etiqueta: '<path d="M12.5 4H20v7.5L11.5 20 4 12.5 12.5 4Z"/><circle cx="16" cy="8" r="1.2"/>',
  estrela: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.6-5 2.6.9-5.6-4-4 5.6-.8L12 3.8Z"/>'
};

// WhatsApp: forma preenchida (marca reconhecível)
const WHATS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.26L2.5 21.5l4.86-1.4a9.43 9.43 0 1 0 4.68-17.6Zm0 17.2a7.8 7.8 0 0 1-3.98-1.09l-.29-.17-2.88.83.84-2.8-.19-.3a7.78 7.78 0 1 1 6.5 3.53Zm4.27-5.83c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.23-.6.76-.74.92-.14.15-.27.17-.5.06-.24-.12-1-.37-1.9-1.17a7.1 7.1 0 0 1-1.31-1.64c-.14-.24 0-.36.1-.48.11-.1.24-.27.36-.41.12-.14.16-.23.24-.39.08-.15.04-.29-.02-.41-.06-.12-.53-1.27-.72-1.74-.19-.46-.39-.4-.53-.4h-.45a.87.87 0 0 0-.63.29 2.65 2.65 0 0 0-.83 1.97c0 1.16.85 2.29.97 2.44.12.16 1.67 2.55 4.05 3.58.57.24 1 .39 1.35.5.57.18 1.08.15 1.49.1.45-.07 1.38-.57 1.58-1.12.2-.54.2-1.01.13-1.11-.06-.1-.21-.16-.45-.28Z"/></svg>';

export function icone(nome, classe = 'ico') {
  if (nome === 'whatsapp') return WHATS.replace('class="ico"', `class="${classe}"`);
  const p = P[nome];
  if (!p) throw new Error(`Ícone inexistente: ${nome}`);
  return `<svg class="${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
}
