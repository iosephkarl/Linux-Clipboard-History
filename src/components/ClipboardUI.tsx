import React, { useState, useEffect } from 'react';
import { Heart, Smile, Image as ImageIcon, ClipboardList, MoreHorizontal, Pin, X, Search, Trash2 } from 'lucide-react';

interface ClipboardItem {
  id: string;
  type: 'text' | 'image';
  content: string;
  is_favorite: number;
  created_at: string;
}

export default function ClipboardUI() {
  const [isActive, setIsActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'favorites' | 'emojis' | 'gifs' | 'kaomoji' | 'symbols' | 'clipboard'>('clipboard');
  const [history, setHistory] = useState<ClipboardItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch clipboard history from backend
  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/clipboard');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  useEffect(() => {
    if (isActive) {
      fetchHistory();
    }
  }, [isActive]);

  const handleClearAll = async () => {
    try {
      await fetch('/api/clipboard', { method: 'DELETE' });
      fetchHistory();
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  const toggleFavorite = async (id: string, currentStatus: number) => {
    try {
      await fetch(`/api/clipboard/${id}/favorite`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_favorite: currentStatus ? 0 : 1 })
      });
      fetchHistory();
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await fetch(`/api/clipboard/${id}`, { method: 'DELETE' });
      fetchHistory();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  // Mock data for static tabs
  const emojis = ['😀', '😂', '🥰', '😎', '🤔', '👍', '🙌', '🔥', '✨', '🎉', '❤️', '😭', '🥺', '🙏', '😊', '😅', '🙄', '🤩', '😴', '🥳'];
  const kaomojis = ['(❁´◡`❁)', '¯\\_(ツ)_/¯', '(╯°□°）╯︵ ┻━┻', '(*^▽^*)', '(┬┬﹏┬┬)', 'ಠ_ಠ', '(¬_¬ )', '(>_<)', '(T_T)', 'ʕ•ᴥ•ʔ'];
  const symbols = ['€', '£', '¥', '¢', '©', '®', '™', '•', '—', 'á', 'é', 'í', 'ó', 'ú', 'ñ', 'ç', '¿', '¡', '«', '»'];
  const mockGifs = [
    'https://picsum.photos/seed/gif1/200/150',
    'https://picsum.photos/seed/gif2/200/150',
    'https://picsum.photos/seed/gif3/200/150',
    'https://picsum.photos/seed/gif4/200/150'
  ];

  // Add a mock item for demonstration
  const addMockItem = async () => {
    const newItem = {
      id: Date.now().toString(),
      type: 'text',
      content: 'Exemplo de texto copiado para a área de transferência do Linux Mint.'
    };
    try {
      await fetch('/api/clipboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
      fetchHistory();
    } catch (error) {
      console.error('Failed to add mock item:', error);
    }
  };

  const renderContent = () => {
    if (!isActive) {
      return (
        <div className="flex flex-col items-center justify-center h-[280px] text-center px-6">
          <div className="mb-6 text-gray-300">
            <ClipboardList size={48} strokeWidth={1.5} />
          </div>
          <h3 className="text-[17px] font-semibold mb-2">Let's get started</h3>
          <p className="text-[13px] text-gray-400 mb-8 leading-relaxed">
            Turn on clipboard history to copy and view multiple items.
          </p>
          <button 
            onClick={() => { setIsActive(true); addMockItem(); }}
            className="bg-white/10 hover:bg-white/20 border border-white/20 px-8 py-2 rounded-md text-[14px] font-medium transition-colors"
          >
            Turn on
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'emojis':
      case 'symbols':
        const items = activeTab === 'emojis' ? emojis : symbols;
        return (
          <div className="grid grid-cols-5 gap-2 p-2">
            {items.map((item, i) => (
              <button key={i} className="text-2xl p-2 hover:bg-white/10 rounded-md transition-colors flex items-center justify-center">
                {item}
              </button>
            ))}
          </div>
        );
      case 'kaomoji':
        return (
          <div className="flex flex-col gap-1 p-2">
            {kaomojis.map((item, i) => (
              <button key={i} className="text-left text-[15px] p-3 hover:bg-white/10 rounded-md transition-colors text-gray-200">
                {item}
              </button>
            ))}
          </div>
        );
      case 'gifs':
        return (
          <div className="flex flex-col gap-3 p-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search GIFs" 
                className="w-full bg-white/5 border border-white/10 rounded-md py-2 pl-9 pr-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {mockGifs.map((url, i) => (
                <div key={i} className="relative aspect-video rounded-md overflow-hidden group cursor-pointer">
                  <img src={url} alt="GIF" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'favorites':
      case 'clipboard':
      default:
        const displayHistory = activeTab === 'favorites' 
          ? history.filter(h => h.is_favorite === 1)
          : history;

        return (
          <div className="flex flex-col gap-2">
            {displayHistory.map((item) => (
              <div 
                key={item.id} 
                className="group relative bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-lg p-4 cursor-pointer transition-all"
              >
                <p className="text-[13px] text-gray-200 pr-8 leading-relaxed line-clamp-3">
                  {item.content}
                </p>
                
                {/* Item Actions */}
                <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                    className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded-md transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id, item.is_favorite); }}
                    className={`p-1.5 rounded-md transition-colors ${item.is_favorite ? 'text-blue-400' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
                    title={item.is_favorite ? "Unpin" : "Pin"}
                  >
                    <Pin size={16} className={item.is_favorite ? "fill-blue-400" : ""} />
                  </button>
                </div>
                {/* Always show pin if it's favorited */}
                {item.is_favorite === 1 && (
                  <div className="absolute bottom-2 right-2 group-hover:hidden">
                    <Pin size={16} className="text-blue-400 fill-blue-400" />
                  </div>
                )}
              </div>
            ))}
            {displayHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[200px] text-gray-400 text-[13px]">
                {activeTab === 'favorites' ? 'No pinned items.' : 'Your clipboard history is empty.'}
              </div>
            )}
          </div>
        );
    }
  };

  const tabs = [
    { id: 'favorites', icon: <Heart size={20} />, label: 'Favorites' },
    { id: 'emojis', icon: <Smile size={20} />, label: 'Emojis' },
    { id: 'gifs', icon: <span className="font-bold text-sm">GIF</span>, label: 'GIFs' },
    { id: 'kaomoji', icon: <span className="font-bold text-sm">;-)</span>, label: 'Kaomoji' },
    { id: 'symbols', icon: <span className="text-lg leading-none">Ω</span>, label: 'Symbols' },
    { id: 'clipboard', icon: <ClipboardList size={20} />, label: 'Clipboard' },
  ];

  return (
    <div className="w-[360px] h-[500px] rounded-xl overflow-hidden shadow-2xl border border-gray-700/50 bg-[#202020]/80 backdrop-blur-xl text-white flex flex-col font-sans relative">
      {/* Top Drag Handle */}
      <div className="w-full h-8 flex items-center justify-center cursor-move absolute top-0 left-0">
        <div className="w-8 h-1 rounded-full bg-gray-500/50"></div>
      </div>
      
      {/* Close Button */}
      <button className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors z-10">
        <X size={16} />
      </button>

      {/* Top Icons Bar */}
      <div className="flex items-center justify-between px-6 pt-12 pb-4 border-b border-transparent">
        {tabs.map(tab => (
          <div key={tab.id} className="relative flex flex-col items-center">
            <button 
              onClick={() => setActiveTab(tab.id as any)}
              className={`transition-colors flex items-center justify-center ${activeTab === tab.id ? 'text-white' : 'text-gray-400 hover:text-white'}`}
              title={tab.label}
            >
              {tab.icon}
            </button>
            {activeTab === tab.id && (
              <div className="absolute -bottom-3 w-4 h-[3px] bg-[#60CDFF] rounded-full"></div>
            )}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between py-4">
          <h2 className="text-[15px] font-semibold text-gray-100">
            {tabs.find(t => t.id === activeTab)?.label}
          </h2>
          {isActive && activeTab === 'clipboard' && history.filter(h => h.is_favorite === 0).length > 0 && (
            <button 
              onClick={handleClearAll}
              className="text-[13px] bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-md border border-white/10 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Content Area */}
        {renderContent()}
      </div>
    </div>
  );
}
