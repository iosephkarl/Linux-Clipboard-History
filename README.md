# Linux Clipboard History

Um gerenciador de área de transferência para Linux Mint, inspirado no Clipboard History do Windows 11.

## Funcionalidades
- Interface translúcida e moderna (Glassmorphism).
- Funciona em segundo plano com ícone na bandeja do sistema (System Tray).
- Atalho global `Super + V` (tecla Windows + V) para abrir o histórico.
- Registra até 30 itens copiados (Ctrl+C).
- Clique em um item para colar automaticamente (Ctrl+V) no aplicativo ativo.
- Suporta tema claro e escuro.
- Todo processamento é 100% local, sem IA ou APIs externas.

## Requisitos do Sistema
- Linux Mint (ou outra distribuição baseada em Debian/Ubuntu)
- Python 3.8+

## Instalação

Abra o terminal e execute os seguintes comandos:

1. Instale as dependências do sistema necessárias para o PyQt6 e controle de teclado/mouse:
```bash
sudo apt update
sudo apt install python3-pip python3-venv libxcb-cursor0 libxcb-xinerama0 libxcb-xfixes0 xdotool
```

2. Crie um ambiente virtual (recomendado) e instale as bibliotecas Python:
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Como Executar

Com o ambiente virtual ativado, execute o script:
```bash
python3 LinuxClipboardHistory.py
```

## Adicionar ao Menu de Aplicativos e Iniciar com o Sistema

Para que o aplicativo apareça no menu do Linux Mint e inicie automaticamente:

1. Crie um arquivo `.desktop` em `~/.local/share/applications/linux-clipboard-history.desktop`:
```ini
[Desktop Entry]
Name=Clipboard History
Comment=Gerenciador de Área de Transferência
Exec=/caminho/completo/para/seu/venv/bin/python3 /caminho/completo/para/LinuxClipboardHistory.py
Icon=edit-copy
Terminal=false
Type=Application
Categories=Utility;
```
*(Lembre-se de substituir `/caminho/completo/para/...` pelos caminhos reais onde você salvou os arquivos)*

2. Para iniciar com o sistema, copie este mesmo arquivo `.desktop` para a pasta `~/.config/autostart/`.

## Observações sobre o Wayland
O Linux Mint padrão utiliza o X11 (Cinnamon, Mate, XFCE), onde este aplicativo funciona perfeitamente. Se você estiver usando uma sessão experimental Wayland, atalhos globais (`pynput`) e automação de mouse/teclado (`pyautogui`) podem ter restrições de segurança impostas pelo servidor gráfico. O script força o uso do X11/XWayland (`QT_QPA_PLATFORM=xcb`) para garantir a compatibilidade.
