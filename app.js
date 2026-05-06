// ============================================================
// UniCesumar Parking — app.js
// Lógica da interface: estado, renderização e eventos
// ============================================================

// ===== CONSTANTES =====

// Mapeamento de tipo de veículo para emoji
const TIPOS_ICONS = {
  motocicleta: '🏍',
  carro:       '🚗',
  camionete:   '🚙'
};

// ===== ESTADO DA APLICAÇÃO =====

// Objeto com os veículos atualmente no pátio
// Formato: { "ABC1234": { tipo: "carro", entrada: Date } }
let veiculos = {};

// Valor total arrecadado no dia (em reais)
let totalArrecadado = 0;

// Quantidade de veículos que saíram sem pagar (até 15 min)
let totalIsentos = 0;

// Histórico de todos os veículos que já saíram
let historico = [];

// ============================================================
// FUNÇÕES DE LÓGICA (espelho do back-end Python)
// ============================================================

/**
 * Calcula o valor a cobrar com base nos minutos de permanência.
 * Regras:
 *   - até 15 min  → gratuito (R$ 0,00)
 *   - até 60 min  → tarifa base (R$ 1,50)
 *   - acima 60min → R$ 1,50 + R$ 1,00 por hora extra completa
 *
 * @param {number} minutos - Tempo de permanência em minutos
 * @returns {number} Valor a cobrar em reais
 */
function calcularValor(minutos) {
  if (minutos <= 15) return 0;
  if (minutos <= 60) return 1.5;
  const extras = Math.floor((minutos - 60) / 60); // horas cheias após a 1ª hora
  return 1.5 + extras;
}

/**
 * Verifica se o estacionamento está dentro do horário de funcionamento.
 * Funciona das 08h às 18h (hora < 18 exclui 18:00 em diante).
 *
 * @returns {boolean} true se aberto, false se fechado
 */
function isAberto() {
  const hora = new Date().getHours();
  return hora >= 8 && hora < 18;
}

// ============================================================
// FUNÇÕES DE INTERFACE
// ============================================================

/**
 * Exibe uma notificação toast temporária na tela.
 *
 * @param {string} msg  - Mensagem a exibir
 * @param {string} type - Tipo visual: 'success' | 'error' | 'info'
 */
function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = type;
  toast.style.display = 'block';

  // Limpa timer anterior (evita conflito entre toasts rápidos)
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

/**
 * Alterna entre as abas "Entrada" e "Saída" no painel de operações.
 *
 * @param {string} tab - 'entrada' ou 'saida'
 */
function switchTab(tab) {
  // Ativa/desativa botões de aba
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active',
      (i === 0 && tab === 'entrada') ||
      (i === 1 && tab === 'saida')
    );
  });

  // Mostra/esconde o conteúdo correspondente
  document.getElementById('tab-entrada').classList.toggle('active', tab === 'entrada');
  document.getElementById('tab-saida').classList.toggle('active', tab === 'saida');
}

// ============================================================
// OPERAÇÕES PRINCIPAIS
// ============================================================

/**
 * Registra a entrada de um veículo no estacionamento.
 * Lê os valores dos campos #placa-entrada e #tipo-veiculo.
 * Valida: horário, campos obrigatórios, placa duplicada.
 */
function registrarEntrada() {
  // Valida horário de funcionamento
  if (!isAberto()) {
    return showToast('Fora do horário! Atendemos das 08h às 18h.', 'error');
  }

  // Lê e normaliza os campos do formulário
  const placa = document.getElementById('placa-entrada').value.trim().toUpperCase();
  const tipo  = document.getElementById('tipo-veiculo').value;

  // Validações de preenchimento
  if (!placa) return showToast('Informe a placa do veículo.', 'error');
  if (!tipo)  return showToast('Selecione o tipo de veículo.', 'error');

  // Verifica se a placa já está no pátio
  if (veiculos[placa]) {
    return showToast(`Veículo ${placa} já está no pátio!`, 'error');
  }

  // Registra o veículo com a hora atual
  veiculos[placa] = { tipo, entrada: new Date() };

  // Limpa os campos
  document.getElementById('placa-entrada').value = '';
  document.getElementById('tipo-veiculo').value  = '';

  showToast(`Entrada registrada: ${placa} (${tipo})`, 'success');
  renderAll(); // Atualiza toda a interface
}

/**
 * Registra a saída de um veículo.
 * Pode receber a placa diretamente (clique na lista) ou ler do campo #placa-saida.
 * Calcula tempo, cobra valor, atualiza histórico e totais.
 *
 * @param {string} [placa] - Placa opcional (quando chamado pelo clique no pátio)
 */
function registrarSaida(placa) {
  // Se não recebeu placa, lê do campo de texto
  if (!placa) {
    placa = document.getElementById('placa-saida').value.trim().toUpperCase();
  }

  // Valida se a placa existe no pátio
  if (!placa || !veiculos[placa]) {
    return showToast('Placa não encontrada no pátio.', 'error');
  }

  // Captura dados e remove veículo do pátio
  const dados = veiculos[placa];
  delete veiculos[placa];

  const saida   = new Date();
  const minutos = Math.floor((saida - dados.entrada) / 60000); // diferença em ms ÷ 60000 = minutos
  const valor   = calcularValor(minutos);

  // Acumula receita e isentos
  totalArrecadado += valor;
  if (valor === 0) totalIsentos++;

  // Adiciona ao início do histórico (mais recente primeiro)
  historico.unshift({
    placa,
    tipo:    dados.tipo,
    entrada: dados.entrada,
    saida,
    minutos,
    valor
  });

  // Limpa campo de saída
  document.getElementById('placa-saida').value = '';

  // Feedback visual
  if (valor === 0) {
    showToast(`${placa} — ${minutos} min — ISENTO`, 'info');
  } else {
    showToast(`${placa} — ${minutos} min — R$ ${valor.toFixed(2)}`, 'success');
  }

  renderAll();
}

/**
 * Encerra o dia: remove todos os veículos do pátio,
 * registra todos no histórico como "removidos" e atualiza a interface.
 * Solicita confirmação antes de executar.
 */
function encerrarDia() {
  if (!confirm('Encerrar o dia? Todos os veículos no pátio serão removidos.')) return;

  const restantes = Object.keys(veiculos).length;

  // Move veículos remanescentes para o histórico com flag forcado: true
  Object.keys(veiculos).forEach(p => {
    historico.unshift({
      placa:   p,
      tipo:    veiculos[p].tipo,
      entrada: veiculos[p].entrada,
      saida:   new Date(),
      minutos: 0,
      valor:   0,
      forcado: true // indica remoção por encerramento, não saída normal
    });
  });

  veiculos = {}; // Esvazia o pátio

  showToast(`Dia encerrado. ${restantes} veículo(s) removido(s) do pátio.`, 'info');
  renderAll();
}

// ============================================================
// RENDERIZAÇÃO DA INTERFACE
// ============================================================

/**
 * Atualiza todos os elementos visuais com base no estado atual.
 * Chamada após cada operação que modifica o estado.
 */
function renderAll() {
  renderStats();
  renderTypeBars();
  renderPatio();
  renderHistorico();
}

/**
 * Atualiza os 4 cards de métricas no topo da tela.
 */
function renderStats() {
  document.getElementById('s-total').textContent = Object.keys(veiculos).length;

  // Formata receita: valores acima de R$1000 ficam como "R$1.0k"
  const rec = totalArrecadado;
  document.getElementById('s-receita').textContent =
    rec >= 1000
      ? `R$${(rec / 1000).toFixed(1)}k`
      : `R$ ${rec.toFixed(2)}`;

  document.getElementById('s-saidas').textContent  = historico.length;
  document.getElementById('s-isentos').textContent = totalIsentos;
}

/**
 * Atualiza as barras de distribuição por tipo de veículo.
 */
function renderTypeBars() {
  const counts = { motocicleta: 0, carro: 0, camionete: 0 };

  // Conta cada tipo de veículo no pátio
  Object.values(veiculos).forEach(v => counts[v.tipo]++);

  const total = Object.keys(veiculos).length || 1; // evita divisão por zero

  // Atualiza largura de cada barra proporcional ao total
  document.getElementById('bar-moto').style.width  = (counts.motocicleta / total * 100) + '%';
  document.getElementById('bar-carro').style.width = (counts.carro       / total * 100) + '%';
  document.getElementById('bar-cam').style.width   = (counts.camionete   / total * 100) + '%';

  // Atualiza contadores numéricos
  document.getElementById('n-moto').textContent  = counts.motocicleta;
  document.getElementById('n-carro').textContent = counts.carro;
  document.getElementById('n-cam').textContent   = counts.camionete;
}

/**
 * Renderiza a lista de veículos atualmente no pátio.
 * Cada item é clicável para registrar saída rapidamente.
 */
function renderPatio() {
  const container = document.getElementById('patio-list');
  const placas    = Object.keys(veiculos);

  if (!placas.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🅿️</div>
        <div>Nenhum veículo estacionado</div>
      </div>`;
    return;
  }

  container.innerHTML = placas.map(p => {
    const v       = veiculos[p];
    const minutos = Math.floor((new Date() - v.entrada) / 60000);
    const horaIn  = v.entrada.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const tipo    = v.tipo.charAt(0).toUpperCase() + v.tipo.slice(1); // Capitaliza

    return `
      <div class="vehicle-item" onclick="registrarSaida('${p}')">
        <div class="vehicle-icon">${TIPOS_ICONS[v.tipo] || '🚗'}</div>
        <div class="vehicle-info">
          <div class="vehicle-plate">${p}</div>
          <div class="vehicle-meta">${tipo} · entrada às ${horaIn}</div>
        </div>
        <div class="vehicle-time">${minutos} min</div>
      </div>`;
  }).join('');
}

/**
 * Renderiza o histórico de saídas do dia.
 */
function renderHistorico() {
  const container = document.getElementById('history-list');

  if (!historico.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div>Nenhuma saída registrada</div>
      </div>`;
    return;
  }

  container.innerHTML = historico.map(r => {
    const horaIn  = r.entrada.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const horaOut = r.saida.toLocaleTimeString('pt-BR',   { hour: '2-digit', minute: '2-digit' });

    // Define label e classe CSS do preço
    const labelPreco = r.forcado
      ? 'Removido'
      : (r.valor === 0 ? 'ISENTO' : `R$ ${r.valor.toFixed(2)}`);
    const classePreco = (r.forcado || r.valor === 0) ? 'price-free' : 'price-paid';

    return `
      <div class="history-item">
        <div>
          <div class="history-plate">${TIPOS_ICONS[r.tipo] || ''} ${r.placa}</div>
          <div class="history-meta">${horaIn} → ${horaOut} · ${r.minutos} min</div>
        </div>
        <span class="history-price ${classePreco}">${labelPreco}</span>
      </div>`;
  }).join('');
}

// ============================================================
// RELÓGIO EM TEMPO REAL
// ============================================================

/**
 * Atualiza o relógio no cabeçalho e o badge de status (Aberto/Fechado).
 * Também atualiza o tempo de permanência de cada veículo no pátio.
 * Executada a cada 1 segundo via setInterval.
 */
function updateClock() {
  const agora  = new Date();
  const aberto = isAberto();

  // Atualiza o relógio
  document.getElementById('clock').innerHTML =
    `<span>${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>`;

  // Atualiza o badge Aberto / Fechado
  const badge = document.getElementById('status-badge');
  badge.textContent = aberto ? 'Aberto' : 'Fechado';
  badge.className   = 'badge ' + (aberto ? 'open' : 'closed');

  // Atualiza o tempo de permanência de cada veículo na lista do pátio
  document.querySelectorAll('.vehicle-time').forEach((el, i) => {
    const placa = Object.keys(veiculos)[i];
    if (placa) {
      const minutos = Math.floor((agora - veiculos[placa].entrada) / 60000);
      el.textContent = minutos + ' min';
    }
  });
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================

setInterval(updateClock, 1000); // Atualiza o relógio a cada segundo
updateClock();                   // Executa imediatamente ao carregar
renderAll();                     // Renderiza o estado inicial (tudo zerado)
