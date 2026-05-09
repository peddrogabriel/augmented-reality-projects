// Botão para mostrar/esconder o menu
document.getElementById('menu-toggle').addEventListener('click', () => {
  document.getElementById('ar-interface').classList.toggle('hidden');
});

function iniciarAR() {
  const modelo = document.querySelector('#modelo');
  const marker = document.querySelector('a-marker');
  const statusDiv = document.getElementById('status');
  const statusIcon = statusDiv.querySelector('.status-icon');
  const statusText = statusDiv.querySelector('.status-text');
  const animationCount = document.getElementById('animation-count');

  if (!modelo || !marker) {
    console.error('Elementos AR não encontrados!');
    return;
  }

  marker.addEventListener('markerFound', () => {
    statusDiv.className = 'status-found';
    statusIcon.textContent = '✅';
    statusText.textContent = 'Marcador detectado! Carregando modelo/animação...';
  });

  marker.addEventListener('markerLost', () => {
    statusDiv.className = 'status-lost';
    statusIcon.textContent = '📍';
    statusText.textContent = 'Marcador perdido. Aponte novamente para o marcador.';
  });


  modelo.addEventListener('model-loaded', (event) => {
    const model = event.detail.model;
    const anims = model?.animations || [];

    console.log("✅ Modelo carregado. Animações:", anims);

    if (anims.length > 0) {
      // Caso queira alterar a nimação, basta trocar o índice do array anims (ex: anims[1] para a segunda animação)
      const first = anims[0];
      const clipName = first.name || "padrão";

      modelo.setAttribute("animation-mixer", {
              clip: clipName,
              loop: "repeat",
              timeScale: 1
            });

      animationCount.textContent = `✅ ${anims.length} animação(ões). Tocando: ${clipName}`;
      animationCount.style.color = '#4ECDC4';
    } else {
      animationCount.textContent = '⚠ Modelo sem animações - use Mesh2Motion';
      animationCount.style.color = '#FFD76E';
    }
  });

  modelo.addEventListener('model-error', (event) => {
    console.error('❌ Erro ao carregar GLB:', event);
    animationCount.textContent = '❌ Erro ao carregar GLB. Verifique a URL.';
    animationCount.style.color = '#f5576c';
  });

  setTimeout(() => {
    if (statusDiv.className === 'status-waiting') {
      statusText.innerHTML = 'Não encontrou o marcador?<br><small>Veja as instruções abaixo</small>';
    }
  }, 10000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarAR);
} else {
  setTimeout(iniciarAR, 500);
}