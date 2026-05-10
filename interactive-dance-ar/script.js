const CAMPAIGNS = [
  {
    id: 'hiphop-basic',
    title: 'Entre no movimento!',
    description: 'Aprenda breakdance do zero!',
    price: '50% de desconto para novos alunos',
    animation: 'HipHop Dancing',
    icon: '🕺',
    position: '-0.5 0.7 -1.3',
    rotation: '0 30 0',
    scale: '0.45 0.45 0.45',
  },
  {
    id: 'break-flair',
    title: 'Giros que impressionam',
    description: 'Do iniciante ao avançado',
    price: 'Desperte o dançarino que existe em você',
    animation: 'Flair',
    icon: '🌀',
    position: '1.7 0.4 -0.67',
    rotation: '0 -30 0',
    scale: '0.3 0.3 0.3',
  },
  {
    id: 'break-freeze',
    title: 'Domine os Freezes',
    description: 'Vire destaque nas batalhas!',
    price: 'Planos a partir de R$ 49,90',
    animation: 'Breakdance Freezes',
    icon: '🧊',
    position: '1.6 0.6 0.2',
    rotation: '0 -40 0',
    scale: '0.35 0.35 0.35',
  },
  {
    id: 'break-footwork',
    title: 'Velocidade nos pés',
    description: 'Não é só dança, é atitude!',
    price: 'Traga um amigo e ganhe desconto',
    animation: 'Breakdance Footwork',
    icon: '👣',
    position: '-0.3 0.9 0.2',
    rotation: '0 360 0',
    scale: '0.25 0.25 0.25',
  },
];

class ButtonManager {
  constructor(containerId, title) {
    this.container = document.getElementById(containerId);
    this.title = title;
    this.buttons = [];
    this.activeButton = null;
  }

  createButton(config) {
    const button = document.createElement('button');
    button.className = config.className || 'control-button';
    button.textContent = config.label;
    button.dataset.id = config.id;

    if (config.icon) {
      button.innerHTML = `${config.icon} ${config.label}`;
    }

    button.addEventListener('click', () => {
      this.setActive(button);
      if (config.onClick) {
        config.onClick(config.data);
      }
    });

    this.buttons.push(button);
    this.container.appendChild(button);
    return button;
  }

  setActive(button) {
    this.buttons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    this.activeButton = button;
  }

  clear() {
    this.container.innerHTML = '';
    this.buttons = [];
    this.activeButton = null;
  }
}

// ============================================================
// ATIVA UMA CAMPANHA PROMOCIONAL
// Troca a animação do personagem e atualiza os <a-text> do card AR
// ============================================================
function activateCampaign(modelo, campaign, markerStatus) {
  // 1. Troca a animação do mascote no modelo 3D
  modelo.setAttribute('animation-mixer', {
    clip: campaign.animation,
    loop: 'repeat',
  });

  // 2. Reposiciona, reorienta e redimensiona o personagem conforme a campanha
  modelo.setAttribute('position', campaign.position);
  modelo.setAttribute('rotation', campaign.rotation);
  modelo.setAttribute('scale',    campaign.scale);

  // 3. Atualiza os textos dinâmicos exibidos no card A-Frame
  //    setAttribute('troika-text', 'value', ...) atualiza apenas a propriedade
  //    'value' do componente, mantendo cor, fontSize e demais config intactos.
  document.getElementById('card-title').setAttribute('troika-text', 'value', campaign.title);
  document.getElementById('card-description').setAttribute('troika-text', 'value', campaign.description);
  document.getElementById('card-price').setAttribute('troika-text', 'value', campaign.price);

  // 4. Reflete a campanha ativa no status da interface
  markerStatus.textContent = `✅ ${campaign.icon} ${campaign.title}`;
}

function iniciarControles() {
  const modelo = document.querySelector('#modelo');
  const marker = document.querySelector('a-marker');
  const markerStatus = document.getElementById('marker-status');
  const loadingText = document.getElementById('loading-text');

  if (!modelo || !marker) {
    console.error('Elementos necessários não encontrados!');
    return;
  }

  const animButtonManager = new ButtonManager('animation-buttons', 'Campanhas');

  // --- LOGICA DE STATUS DO SEGUNDO GRUPO (MARKER) ---
  marker.addEventListener('markerFound', () => {
    markerStatus.textContent = '✅ Marcador detectado! Carregando modelo...';
    markerStatus.className = 'found';
  });

  marker.addEventListener('markerLost', () => {
    markerStatus.textContent = '📍 Marcador perdido. Aponte novamente.';
    markerStatus.className = 'lost';
  });

  const timeoutId = setTimeout(() => {
    if (markerStatus.className !== 'found') {
      loadingText.innerHTML =
        '<strong>Dica:</strong> Aponte para o marcador Hiro!<br><small>Baixe em: <a href="https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png" target="_blank" style="color: #4ECDC4;">bit.ly/hiro-marker</a></small>';
    }
  }, 10000);

  // Quando o modelo 3D termina de carregar
  modelo.addEventListener('model-loaded', () => {
    clearTimeout(timeoutId);
    loadingText.style.display = 'none';

    // Ativa a primeira campanha automaticamente
    activateCampaign(modelo, CAMPAIGNS[0], markerStatus);

    // Cria um botão para cada campanha definida no JSON
    CAMPAIGNS.forEach((campaign, index) => {
      const button = animButtonManager.createButton({
        id: campaign.id,
        label: `${campaign.icon} ${campaign.title}`,
        className: 'anim-button',
        data: campaign,
        onClick: (data) => activateCampaign(modelo, data, markerStatus),
      });
      if (index === 0) animButtonManager.setActive(button);
    });
  });

  // Tratamento de erro ao carregar o modelo
  modelo.addEventListener('model-error', () => {
    clearTimeout(timeoutId);
    markerStatus.textContent = '❌ Erro ao carregar modelo. Verifique a URL.';
    loadingText.innerHTML = '<strong>❌ Erro ao carregar o modelo 3D</strong>';
    loadingText.style.color = '#f5576c';
  });
}

function initMenuToggle() {
  const toggleBtn = document.getElementById('menu-toggle');
  const panel = document.getElementById('animation-controls');

  if (!toggleBtn || !panel) return;

  toggleBtn.addEventListener('click', () => {
    const isHidden = panel.classList.toggle('hidden');
    toggleBtn.textContent = isHidden ? '☰' : '✖';
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    iniciarControles();
    initMenuToggle();
  });
} else {
  setTimeout(() => {
    iniciarControles();
    initMenuToggle();
  }, 500);
}