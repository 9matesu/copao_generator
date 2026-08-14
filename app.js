/**
 * ============================================================================
 * CALCULADORA DE COPÃO (CRUZEIRO / SP) — MOTOR MATEMÁTICO & RATEIO INDIVIDUAL
 * ============================================================================
 */

// Tabela de Preços Base das Adegas de Cruzeiro/SP
const ADEGAS = {
  regional: {
    passport: 48.00,
    whitehorse: 88.00,
    redlabel: 95.00,
    ballantines: 89.00,
    jackdaniels: 145.00,
    ginrocks: 38.00,
    gintanqueray: 115.00,
    smirnoff: 42.00,
    absolut: 105.00,
    bally2l: 14.00,
    monster473: 9.50,
    redbull250: 8.50,
    ice: 3.50,
    cups10: 8.00
  },
  centro: {
    passport: 52.00,
    whitehorse: 92.00,
    redlabel: 99.00,
    ballantines: 94.00,
    jackdaniels: 155.00,
    ginrocks: 42.00,
    gintanqueray: 120.00,
    smirnoff: 46.00,
    absolut: 110.00,
    bally2l: 16.00,
    monster473: 10.00,
    redbull250: 9.00,
    ice: 4.00,
    cups10: 9.00
  },
  vilanova: {
    passport: 46.00,
    whitehorse: 85.00,
    redlabel: 92.00,
    ballantines: 88.00,
    jackdaniels: 140.00,
    ginrocks: 36.00,
    gintanqueray: 112.00,
    smirnoff: 40.00,
    absolut: 100.00,
    bally2l: 13.50,
    monster473: 9.00,
    redbull250: 8.50,
    ice: 3.00,
    cups10: 7.50
  },
  itagacaba: {
    passport: 45.00,
    whitehorse: 84.00,
    redlabel: 90.00,
    ballantines: 86.00,
    jackdaniels: 139.00,
    ginrocks: 35.00,
    gintanqueray: 110.00,
    smirnoff: 39.00,
    absolut: 98.00,
    bally2l: 13.00,
    monster473: 9.00,
    redbull250: 8.00,
    ice: 3.00,
    cups10: 7.00
  }
};

const SPIRITS = {
  passport: { name: "Whisky Passport", volume: 1000 },
  whitehorse: { name: "Whisky White Horse", volume: 1000 },
  redlabel: { name: "Whisky Red Label", volume: 1000 },
  ballantines: { name: "Whisky Ballantine's", volume: 1000 },
  jackdaniels: { name: "Whiskey Jack Daniel's", volume: 1000 },
  ginrocks: { name: "Gin Rocks", volume: 1000 },
  gintanqueray: { name: "Gin Tanqueray", volume: 750 },
  smirnoff: { name: "Vodka Smirnoff", volume: 998 },
  absolut: { name: "Vodka Absolut", volume: 1000 }
};

const ENERGIES = {
  bally2l: { name: "Bally 2 Litros (Pet)", volume: 2000 },
  monster473: { name: "Monster 473ml (Lata)", volume: 473 },
  redbull250: { name: "Red Bull 250ml (Lata)", volume: 250 }
};

// Estado da Aplicação
let state = {
  people: [
    { id: 1, name: "Matheus", cups: 3 },
    { id: 2, name: "Amigo 1", cups: 2 },
    { id: 3, name: "Amigo 2", cups: 2 },
    { id: 4, name: "Amigo 3", cups: 1 }
  ],
  dose: 100, // 100ml ou 150ml
  spirit: 'passport',
  energy: 'bally2l',
  adega: 'regional',
  customPrices: {},
  pixKey: '',
  lastResult: null
};

// Formatação R$
function formatCurrency(num) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

// Obter preço atual de um item
function getPrice(key) {
  if (state.customPrices[key] !== undefined) {
    return state.customPrices[key];
  }
  const adegaObj = ADEGAS[state.adega] || ADEGAS.regional;
  return adegaObj[key] !== undefined ? adegaObj[key] : 0;
}

// Salvar no LocalStorage
function persist() {
  try {
    localStorage.setItem('copao_people_v2', JSON.stringify(state.people));
    localStorage.setItem('copao_prices_v2', JSON.stringify(state.customPrices));
    localStorage.setItem('copao_pix_v2', state.pixKey);
    localStorage.setItem('copao_dose_v2', state.dose);
  } catch (e) {}
}

function loadPersisted() {
  try {
    const savedPeople = localStorage.getItem('copao_people_v2');
    if (savedPeople) {
      const parsed = JSON.parse(savedPeople);
      if (Array.isArray(parsed) && parsed.length > 0) state.people = parsed;
    }
    const p = localStorage.getItem('copao_prices_v2');
    if (p) state.customPrices = JSON.parse(p);
    const pix = localStorage.getItem('copao_pix_v2');
    if (pix) state.pixKey = pix;
    const dose = localStorage.getItem('copao_dose_v2');
    if (dose) state.dose = parseInt(dose, 10);
  } catch (e) {}
}

// Renderizar Lista de Pessoas no DOM
function renderPeopleList() {
  const container = document.getElementById('people-list');
  container.innerHTML = state.people.map((p, index) => `
    <div class="person-row" data-id="${p.id}">
      <input type="text" class="person-name-input" value="${p.name}" placeholder="Nome ${index + 1}" data-id="${p.id}">
      <div class="person-stepper">
        <button type="button" class="btn-step-mini" data-action="dec" data-id="${p.id}" aria-label="Diminuir">−</button>
        <span class="person-cups-val" id="cups-val-${p.id}">${p.cups}</span>
        <button type="button" class="btn-step-mini" data-action="inc" data-id="${p.id}" aria-label="Aumentar">+</button>
      </div>
      <span class="person-unit-label">copo${p.cups !== 1 ? 's' : ''}</span>
      ${state.people.length > 1 ? `<button type="button" class="btn-remove-person" data-id="${p.id}" title="Remover integrante">×</button>` : ''}
    </div>
  `).join('');

  // Listeners para nome
  container.querySelectorAll('.person-name-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const id = parseInt(e.target.getAttribute('data-id'), 10);
      const person = state.people.find(p => p.id === id);
      if (person) {
        person.name = e.target.value;
        persist();
        updateCalculationsOnly();
      }
    });
  });

  // Listeners para botões + e -
  container.querySelectorAll('.btn-step-mini').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.getAttribute('data-id'), 10);
      const action = btn.getAttribute('data-action');
      const person = state.people.find(p => p.id === id);
      if (person) {
        if (action === 'inc') person.cups++;
        if (action === 'dec' && person.cups > 0) person.cups--;
        document.getElementById(`cups-val-${id}`).textContent = person.cups;
        persist();
        recalculate();
      }
    });
  });

  // Listeners para remover
  container.querySelectorAll('.btn-remove-person').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'), 10);
      state.people = state.people.filter(p => p.id !== id);
      persist();
      renderPeopleList();
      recalculate();
    });
  });
}

// Recalcular e Renderizar Interface
function recalculate() {
  const totalCups = state.people.reduce((acc, p) => acc + (p.cups || 0), 0);
  const totalPeople = state.people.length;

  // Atualizar banner de total de copos
  document.getElementById('total-cups-display').textContent = `${totalCups} copões de 700ml (${totalPeople} pessoa${totalPeople > 1 ? 's' : ''})`;

  // Cálculo da Receita
  const doseMl = state.dose;
  const spiritInfo = SPIRITS[state.spirit];
  const spiritBottles = totalCups > 0 ? Math.ceil((totalCups * doseMl) / spiritInfo.volume) : 0;

  const energyInfo = ENERGIES[state.energy];
  const energyPerCup = doseMl === 100 ? 400 : 350;
  const energyUnits = totalCups > 0 ? Math.ceil((totalCups * energyPerCup) / energyInfo.volume) : 0;

  const iceCount = totalCups;
  const cupPacks = totalCups > 0 ? Math.ceil(totalCups / 10) : 0;

  // Preços Unitários
  const spiritPrice = getPrice(state.spirit);
  const energyPrice = getPrice(state.energy);
  const icePrice = getPrice('ice');
  const cupPackPrice = getPrice('cups10');

  // Subtotais
  const spiritTotal = spiritBottles * spiritPrice;
  const energyTotal = energyUnits * energyPrice;
  const iceTotal = iceCount * icePrice;
  const cupTotal = cupPacks * cupPackPrice;

  const grandTotal = spiritTotal + energyTotal + iceTotal + cupTotal;
  const costPerCup = totalCups > 0 ? (grandTotal / totalCups) : 0;

  // Renderizar Lista de Compras
  const listEl = document.getElementById('shopping-list');
  listEl.innerHTML = `
    <div class="shopping-row">
      <div class="item-left">
        <span class="item-name-tag">${spiritBottles}x ${spiritInfo.name}</span>
        <span class="item-calc-sub">${spiritInfo.volume}ml • Dose de ${doseMl}ml (${totalCups * doseMl}ml total)</span>
      </div>
      <div class="item-right">
        <div class="price-input-wrap">
          <span>R$</span>
          <input type="number" step="0.50" class="price-num-input" data-key="${state.spirit}" value="${spiritPrice.toFixed(2)}">
        </div>
        <span class="item-subtotal-tag">${formatCurrency(spiritTotal)}</span>
      </div>
    </div>

    <div class="shopping-row">
      <div class="item-left">
        <span class="item-name-tag">${energyUnits}x ${energyInfo.name}</span>
        <span class="item-calc-sub">~${energyPerCup}ml por copo (${totalCups * energyPerCup}ml total)</span>
      </div>
      <div class="item-right">
        <div class="price-input-wrap">
          <span>R$</span>
          <input type="number" step="0.50" class="price-num-input" data-key="${state.energy}" value="${energyPrice.toFixed(2)}">
        </div>
        <span class="item-subtotal-tag">${formatCurrency(energyTotal)}</span>
      </div>
    </div>

    <div class="shopping-row">
      <div class="item-left">
        <span class="item-name-tag">${iceCount}x Gelos de Sabor</span>
        <span class="item-calc-sub">1 gelo inteiro por copo</span>
      </div>
      <div class="item-right">
        <div class="price-input-wrap">
          <span>R$</span>
          <input type="number" step="0.25" class="price-num-input" data-key="ice" value="${icePrice.toFixed(2)}">
        </div>
        <span class="item-subtotal-tag">${formatCurrency(iceTotal)}</span>
      </div>
    </div>

    <div class="shopping-row">
      <div class="item-left">
        <span class="item-name-tag">${cupPacks}x Pacote Copos 700ml</span>
        <span class="item-calc-sub">${cupPacks * 10} copos no total</span>
      </div>
      <div class="item-right">
        <div class="price-input-wrap">
          <span>R$</span>
          <input type="number" step="0.50" class="price-num-input" data-key="cups10" value="${cupPackPrice.toFixed(2)}">
        </div>
        <span class="item-subtotal-tag">${formatCurrency(cupTotal)}</span>
      </div>
    </div>
  `;

  // Listener para inputs de preços editáveis na hora
  listEl.querySelectorAll('.price-num-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const key = e.target.getAttribute('data-key');
      const val = parseFloat(e.target.value) || 0;
      state.customPrices[key] = val;
      persist();
      recalculate();
    });
  });

  // Atualizar Totais e Rateio
  document.getElementById('subtotal-display').textContent = formatCurrency(grandTotal);
  document.getElementById('cup-price-display').innerHTML = `${formatCurrency(costPerCup)} <span class="per-cup-label">/ copão</span>`;
  document.getElementById('split-summary-display').textContent = `Total de ${formatCurrency(grandTotal)} para ${totalCups} copão(ões)`;

  // Renderizar Lista de Rateio Individual
  const individualListEl = document.getElementById('individual-split-list');
  individualListEl.innerHTML = state.people.map(p => {
    const personTotal = (p.cups || 0) * costPerCup;
    return `
      <div class="indiv-row">
        <div>
          <strong class="indiv-name">${p.name || 'Sem nome'}</strong>
          <span class="indiv-cups"> (${p.cups} copo${p.cups !== 1 ? 's' : ''})</span>
        </div>
        <span class="indiv-price">${formatCurrency(personTotal)}</span>
      </div>
    `;
  }).join('');

  state.lastResult = {
    people: state.people,
    totalCups,
    doseMl,
    spiritName: spiritInfo.name,
    spiritBottles,
    energyName: energyInfo.name,
    energyUnits,
    iceCount,
    cupPacks,
    grandTotal,
    costPerCup
  };
}

function updateCalculationsOnly() {
  recalculate();
}

// Gerar Mensagem Formatada para WhatsApp com Nomes Individuais
function generateWhatsAppMessage() {
  const r = state.lastResult;
  if (!r) return '';

  const pix = state.pixKey.trim();
  const pixText = pix ? `\n\n💸 *Chave Pix para pagamento:*\n\`${pix}\`` : '';

  const peopleLines = r.people.map(p => {
    const personVal = formatCurrency((p.cups || 0) * r.costPerCup);
    return `▪ *${p.name || 'Integrante'}* (${p.cups} copo${p.cups !== 1 ? 's' : ''}): ${personVal}`;
  }).join('\n');

  return `🍹 *RATEIO DO COPÃO (700ML)* 🍹\n📍 *Cruzeiro / SP*\n\n` +
    `🥤 *Total de Copões:* ${r.totalCups} copos\n` +
    `🥃 *Dose:* ${r.doseMl}ml por copo\n` +
    `💰 *Custo por copão:* ${formatCurrency(r.costPerCup)}\n\n` +
    `🛒 *COMPRAS NA ADEGA:*\n` +
    `▪ ${r.spiritBottles}x ${r.spiritName}\n` +
    `▪ ${r.energyUnits}x ${r.energyName}\n` +
    `▪ ${r.iceCount}x Gelos de Sabor\n` +
    `▪ ${r.cupPacks}x Pacote(s) de Copos 700ml\n\n` +
    `💵 *VALOR TOTAL DA ADEGA:* ${formatCurrency(r.grandTotal)}\n\n` +
    `👥 *QUANTO FICA PRA CADA UM:*\n` +
    peopleLines +
    pixText +
    `\n\n⚡ _Calculado pelo Copão Generator_`;
}

// Inicializar Eventos
function init() {
  loadPersisted();
  renderPeopleList();

  // Botão Adicionar Pessoa
  document.getElementById('btn-add-person').addEventListener('click', () => {
    const nextId = state.people.length > 0 ? Math.max(...state.people.map(p => p.id)) + 1 : 1;
    state.people.push({
      id: nextId,
      name: `Amigo ${state.people.length + 1}`,
      cups: 2
    });
    persist();
    renderPeopleList();
    recalculate();
  });

  // Pílulas de Dose (100ml / 150ml)
  const pillBtns = document.querySelectorAll('#dose-pills .pill-btn');
  pillBtns.forEach(btn => {
    const doseVal = parseInt(btn.getAttribute('data-dose'), 10);
    if (doseVal === state.dose) {
      pillBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }
    btn.addEventListener('click', () => {
      pillBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.dose = doseVal;
      persist();
      recalculate();
    });
  });

  // Select Destilado & Energético
  const selectSpirit = document.getElementById('select-spirit');
  selectSpirit.value = state.spirit;
  selectSpirit.addEventListener('change', (e) => {
    state.spirit = e.target.value;
    recalculate();
  });

  const selectEnergy = document.getElementById('select-energy');
  selectEnergy.value = state.energy;
  selectEnergy.addEventListener('change', (e) => {
    state.energy = e.target.value;
    recalculate();
  });

  // Select Adega
  const selectAdega = document.getElementById('select-adega');
  selectAdega.value = state.adega;
  selectAdega.addEventListener('change', (e) => {
    state.adega = e.target.value;
    state.customPrices = {}; // Reseta customizações ao trocar a adega base
    recalculate();
  });

  // Chave Pix
  const inputPix = document.getElementById('input-pix');
  inputPix.value = state.pixKey;
  inputPix.addEventListener('input', (e) => {
    state.pixKey = e.target.value;
    persist();
  });

  // Copiar WhatsApp
  document.getElementById('btn-copy-whatsapp').addEventListener('click', async () => {
    const text = generateWhatsAppMessage();
    const alertEl = document.getElementById('copy-alert-msg');
    try {
      await navigator.clipboard.writeText(text);
      alertEl.textContent = '✓ Cobrança copiada! Cole no grupo do WhatsApp.';
    } catch (err) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      alertEl.textContent = '✓ Cobrança copiada!';
    }
    setTimeout(() => { alertEl.textContent = ''; }, 3500);
  });

  recalculate();
}

document.addEventListener('DOMContentLoaded', init);
