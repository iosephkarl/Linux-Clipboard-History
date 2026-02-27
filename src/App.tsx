import React from 'react';
import { Download, Terminal, CheckCircle2, AlertTriangle, Package, Code2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#1e1e1e] text-gray-200 font-sans flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl w-full bg-[#252526] border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#2d2d2d] border-b border-gray-700 p-6 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Aplicativo Desktop Concluído</h1>
            <p className="text-gray-400 text-sm mt-1">100% Offline, sem dependências web, pronto para empacotamento.</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-5 flex gap-4">
            <AlertTriangle className="text-yellow-500 shrink-0 mt-1" />
            <div>
              <h3 className="text-yellow-500 font-semibold mb-2 text-lg">Esclarecimento Importante sobre dependências web:</h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Você tem toda a razão! O arquivo <code className="bg-black/30 px-1 rounded text-yellow-400">server.ts</code> e dependências como <code className="bg-black/30 px-1 rounded text-yellow-400">@google/genai</code>, <code className="bg-black/30 px-1 rounded text-yellow-400">vite</code> e <code className="bg-black/30 px-1 rounded text-yellow-400">express</code> pertencem <strong>exclusivamente a este ambiente de chat/sandbox</strong> que estamos usando para conversar. Eles <strong>NÃO</strong> fazem parte do seu aplicativo final. 
                <br/><br/>
                Para resolver isso definitivamente e garantir que você tenha um aplicativo <strong>100% offline e nativo</strong>, eu criei uma pasta isolada chamada <code className="bg-black/30 px-1 rounded text-white">linux-clipboard-history-desktop</code> contendo apenas o código puro do Electron (HTML, CSS, JS e SQLite), sem React, sem Vite e sem servidores web.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Terminal size={20} className="text-blue-400" />
                Como empacotar e instalar no Linux Mint
              </h2>
              
              <div className="space-y-4">
                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-3">1. Crie a pasta do projeto no seu terminal:</p>
                  <pre className="text-sm text-emerald-400 font-mono overflow-x-auto">
                    <code>mkdir linux-clipboard-history && cd linux-clipboard-history</code>
                  </pre>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-3">2. Copie os 5 arquivos essenciais (disponíveis no código-fonte gerado nesta sessão):</p>
                  <ul className="list-disc list-inside text-sm text-gray-300 space-y-1 font-mono">
                    <li>package.json</li>
                    <li>main.js (Backend Electron + SQLite)</li>
                    <li>index.html (Interface)</li>
                    <li>styles.css (Estilos)</li>
                    <li>renderer.js (Lógica da Interface)</li>
                  </ul>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-3">3. Instale as dependências locais (apenas Electron e SQLite):</p>
                  <pre className="text-sm text-emerald-400 font-mono overflow-x-auto">
                    <code>npm install</code>
                  </pre>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-3">4. Gere o pacote .deb para instalação ou envio ao Flathub:</p>
                  <pre className="text-sm text-emerald-400 font-mono overflow-x-auto">
                    <code>npm run dist</code>
                  </pre>
                  <p className="text-xs text-gray-500 mt-2">O arquivo .deb será gerado na pasta "dist/". Basta dar dois cliques no Linux Mint para instalar.</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Package size={20} className="text-purple-400" />
                O que tem no aplicativo final?
              </h2>
              
              <div className="space-y-4">
                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-5">
                  <h4 className="text-white font-medium mb-2 flex items-center gap-2"><Code2 size={16} className="text-gray-400"/> Arquitetura Limpa</h4>
                  <p className="text-sm text-gray-400">O aplicativo foi reescrito usando apenas <strong>Vanilla JavaScript, HTML e CSS puro</strong> no frontend. Isso significa zero tempo de build, zero dependências web e funcionamento 100% offline.</p>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-5">
                  <h4 className="text-white font-medium mb-2 flex items-center gap-2"><Code2 size={16} className="text-gray-400"/> Backend Integrado</h4>
                  <p className="text-sm text-gray-400">O <strong>Electron (main.js)</strong> gerencia a leitura da área de transferência a cada 500ms, salva no banco de dados local <strong>SQLite</strong> e gerencia o atalho global <kbd className="bg-gray-800 px-1 rounded">Super+V</kbd>.</p>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-5">
                  <h4 className="text-white font-medium mb-2 flex items-center gap-2"><Code2 size={16} className="text-gray-400"/> Funcionalidades</h4>
                  <ul className="text-sm text-gray-400 space-y-2 list-disc list-inside">
                    <li>Histórico salvo localmente (SQLite).</li>
                    <li>Aba de Favoritos (Pin).</li>
                    <li>Abas estáticas (Emojis, Kaomojis, Símbolos) prontas para copiar.</li>
                    <li>Aba de GIFs configurada para aviso offline.</li>
                    <li>Ícone na bandeja do sistema (System Tray).</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
