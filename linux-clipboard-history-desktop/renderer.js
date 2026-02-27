const { ipcRenderer } = require('electron');

const tabs = document.querySelectorAll('.tab');
const contentDiv = document.getElementById('content');
const tabTitle = document.getElementById('tab-title');
const clearBtn = document.getElementById('clear-btn');
let currentTab = 'clipboard';

// Dados 100% Offline
const emojis = ['😀','😂','🥰','😎','🤔','👍','🙌','🔥','✨','🎉','❤️','😭','🥺','🙏','😊','😅','🙄','🤩','😴','🥳'];
const kaomojis = ['(❁´◡`❁)','¯\\_(ツ)_/¯','(╯°□°）╯︵ ┻━┻','(*^▽^*)','(┬┬﹏┬┬)','ಠ_ಠ','(¬_¬ )','(>_<)','(T_T)','ʕ•ᴥ•ʔ'];
const symbols = ['€','£','¥','¢','©','®','™','•','—','á','é','í','ó','ú','ñ','ç','¿','¡','«','»'];

document.getElementById('close-btn').onclick = () => window.close();

tabs.forEach(tab => {
  tab.onclick = () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTab = tab.dataset.tab;
    
    const titles = {
      'favorites': 'Favoritos',
      'emojis': 'Emojis',
      'gifs': 'GIFs',
      'kaomoji': 'Kaomoji',
      'symbols': 'Símbolos',
      'clipboard': 'Área de Transferência'
    };
    tabTitle.innerText = titles[currentTab];
    renderContent();
  };
});

clearBtn.onclick = async () => {
  await ipcRenderer.invoke('clear-history');
  renderContent();
};

ipcRenderer.on('update-history', () => {
  if (currentTab === 'clipboard' || currentTab === 'favorites') renderContent();
});

async function renderContent() {
  contentDiv.innerHTML = '';
  clearBtn.style.display = 'none';

  if (currentTab === 'emojis' || currentTab === 'symbols') {
    const items = currentTab === 'emojis' ? emojis : symbols;
    const grid = document.createElement('div');
    grid.className = 'grid';
    items.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'grid-btn';
      btn.innerText = item;
      btn.onclick = () => ipcRenderer.invoke('copy-to-clipboard', item);
      grid.appendChild(btn);
    });
    contentDiv.appendChild(grid);
    return;
  }

  if (currentTab === 'kaomoji') {
    kaomojis.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'list-btn';
      btn.innerText = item;
      btn.onclick = () => ipcRenderer.invoke('copy-to-clipboard', item);
      contentDiv.appendChild(btn);
    });
    return;
  }

  if (currentTab === 'gifs') {
    contentDiv.innerHTML = '<p style="text-align:center; color:#888; margin-top:20px; font-size:13px;">A busca de GIFs requer API externa.<br>Modo 100% Offline Ativado.</p>';
    return;
  }

  // Histórico e Favoritos (SQLite)
  const history = await ipcRenderer.invoke('get-history');
  const displayItems = currentTab === 'favorites' ? history.filter(h => h.is_favorite) : history;

  if (displayItems.length === 0) {
    contentDiv.innerHTML = `<p style="text-align:center; color:#888; margin-top:50px; font-size:13px;">${currentTab === 'favorites' ? 'Nenhum item favoritado.' : 'O histórico está vazio.'}</p>`;
    return;
  }

  if (currentTab === 'clipboard' && history.filter(h => !h.is_favorite).length > 0) {
    clearBtn.style.display = 'block';
  }

  displayItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'item';
    div.onclick = () => ipcRenderer.invoke('copy-to-clipboard', item.content);
    
    const p = document.createElement('p');
    p.innerText = item.content;
    
    const actions = document.createElement('div');
    actions.className = 'actions';
    
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-icon';
    delBtn.innerHTML = '🗑️';
    delBtn.title = 'Excluir';
    delBtn.onclick = async (e) => { 
      e.stopPropagation(); 
      await ipcRenderer.invoke('delete-item', item.id); 
      renderContent(); 
    };
    
    const pinBtn = document.createElement('button');
    pinBtn.className = `btn-icon ${item.is_favorite ? 'active' : ''}`;
    pinBtn.innerHTML = '📌';
    pinBtn.title = item.is_favorite ? 'Desafixar' : 'Fixar';
    pinBtn.onclick = async (e) => { 
      e.stopPropagation(); 
      await ipcRenderer.invoke('toggle-favorite', item.id, !item.is_favorite); 
      renderContent(); 
    };
    
    actions.appendChild(delBtn);
    actions.appendChild(pinBtn);
    
    div.appendChild(p);
    div.appendChild(actions);
    
    // Sempre mostrar o pin se for favorito
    if (item.is_favorite) {
      const staticPin = document.createElement('div');
      staticPin.innerHTML = '📌';
      staticPin.style.position = 'absolute';
      staticPin.style.bottom = '8px';
      staticPin.style.right = '8px';
      staticPin.style.fontSize = '12px';
      div.appendChild(staticPin);
      
      div.addEventListener('mouseenter', () => staticPin.style.display = 'none');
      div.addEventListener('mouseleave', () => staticPin.style.display = 'block');
    }
    
    contentDiv.appendChild(div);
  });
}

// Inicializar
renderContent();
