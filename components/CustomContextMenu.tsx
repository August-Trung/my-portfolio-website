import React, { useEffect, useState, useRef } from 'react';
import { RefreshCw, ArrowLeft, Copy, Share2, Scissors, ClipboardPaste, CheckCircle2, AlertTriangle } from 'lucide-react';

const CustomContextMenu: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [toastMsg, setToastMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [hasSelection, setHasSelection] = useState(false);
  const [isInputTarget, setIsInputTarget] = useState(false);
  const [targetEl, setTargetEl] = useState<HTMLElement | null>(null);
  
  // Internal Clipboard Buffer (Fallback if system clipboard read is denied)
  const internalBuffer = useRef<string>('');
  
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // LISTEN FOR GLOBAL COPY EVENTS
    // This ensures that if the user presses Ctrl+C or uses browser UI to copy, 
    // we capture it in our internal buffer so 'Paste' works even if Navigator API blocks read.
    const handleGlobalCopy = () => {
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) {
            internalBuffer.current = selection.toString();
        }
    };
    
    document.addEventListener('copy', handleGlobalCopy);

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      
      const el = e.target as HTMLElement;
      setTargetEl(el);

      // Check for text selection
      const selection = window.getSelection();
      const _hasSelection = !!selection && selection.toString().length > 0;
      setHasSelection(_hasSelection);

      // Check if target is an input field
      const _isInput = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';
      setIsInputTarget(_isInput);
      
      // USE CLIENT COORDINATES
      let x = e.clientX;
      let y = e.clientY;
      
      const menuWidth = 240;
      // Dynamic height calculation roughly based on visible items
      const estimatedHeight = _isInput ? 300 : 220;

      // Horizontal Boundary
      if (x + menuWidth > window.innerWidth) {
          x -= menuWidth;
      }

      // Vertical Boundary
      if (y + estimatedHeight > window.innerHeight) {
          y -= estimatedHeight;
          // Safety check if menu is still too tall for top
          if (y < 0) y = 10; 
      }

      setPosition({ x, y });
      setVisible(true);
    };

    const handleClick = () => setVisible(false);
    const handleScroll = () => setVisible(false);

    // Disable F12 and specific key combos
    const handleKeyDown = (e: KeyboardEvent) => {
        if (
            e.key === 'F12' || 
            (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) || 
            (e.ctrlKey && e.key === 'U')
        ) {
            e.preventDefault();
        }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('click', handleClick);
    document.addEventListener('scroll', handleScroll);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('copy', handleGlobalCopy);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Auto-hide toast
  useEffect(() => {
    if (toastMsg) {
        const timer = setTimeout(() => setToastMsg(null), 2500);
        return () => clearTimeout(timer);
    }
  }, [toastMsg]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
      setToastMsg({ text: msg, type });
  };

  const handleAction = async (action: string) => {
    setVisible(false);
    const selection = window.getSelection()?.toString() || '';

    switch (action) {
        case 'refresh':
            window.location.reload();
            break;
        case 'back':
            window.history.back();
            break;
        case 'cut':
            if (isInputTarget && targetEl) {
                targetEl.focus();
                
                // Save to Internal Buffer
                const sel = window.getSelection()?.toString() || '';
                if (sel) internalBuffer.current = sel;

                // Try execCommand first
                const success = document.execCommand('cut');
                if (!success) {
                    // Fallback manual cut
                    try {
                        await navigator.clipboard.writeText(sel);
                        
                        const inputEl = targetEl as HTMLInputElement | HTMLTextAreaElement;
                        const start = inputEl.selectionStart || 0;
                        const end = inputEl.selectionEnd || 0;
                        const val = inputEl.value;
                        const newVal = val.substring(0, start) + val.substring(end);
                        
                        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inputEl), "value")?.set;
                        if (nativeInputValueSetter) {
                             nativeInputValueSetter.call(inputEl, newVal);
                        } else {
                             inputEl.value = newVal;
                        }
                        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
                    } catch (e) {
                        showToast("CUT FAILED", 'error');
                        return;
                    }
                }
                showToast("TEXT CUT TO BUFFER", 'success');
            }
            break;
        case 'copy':
            if (hasSelection) {
                await navigator.clipboard.writeText(selection);
                internalBuffer.current = selection; // Backup to internal buffer
                showToast("TEXT COPIED", 'success');
            } else {
                await navigator.clipboard.writeText(window.location.href);
                showToast("URL COPIED", 'success');
            }
            break;
        case 'paste':
            if (isInputTarget && targetEl) {
                try {
                    // 1. Refocus
                    targetEl.focus();
                    
                    let text = '';
                    let source = 'SYSTEM';

                    // 2. Try Reading System Clipboard
                    // Note: This often fails in custom menus without permissions
                    try {
                        text = await navigator.clipboard.readText();
                    } catch (err) {
                        // Permission denied or not supported
                        // Silently fail to fallback
                    }

                    // 3. Fallback to Internal Buffer if System failed or empty
                    if (!text && internalBuffer.current) {
                        text = internalBuffer.current;
                        source = 'INTERNAL';
                    }

                    if (!text) {
                        throw new Error("Clipboard empty and access denied");
                    }
                    
                    // 4. Insert Text
                    // Try document.execCommand('insertText') first (Best for React)
                    const success = document.execCommand('insertText', false, text);
                    
                    // 5. Fallback: Native Value Setter Hack
                    if (!success) {
                        const activeEl = targetEl as HTMLInputElement | HTMLTextAreaElement;
                        
                        const start = activeEl.selectionStart || 0;
                        const end = activeEl.selectionEnd || 0;
                        const val = activeEl.value;
                        const newVal = val.substring(0, start) + text + val.substring(end);
                        
                        // Handle both Input and Textarea prototypes
                        const proto = Object.getPrototypeOf(activeEl);
                        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
                        
                        if (nativeInputValueSetter) {
                            nativeInputValueSetter.call(activeEl, newVal);
                        } else {
                            activeEl.value = newVal;
                        }
                        
                        activeEl.dispatchEvent(new Event('input', { bubbles: true }));
                        activeEl.dispatchEvent(new Event('change', { bubbles: true }));
                        
                        const newCursorPos = start + text.length;
                        activeEl.setSelectionRange(newCursorPos, newCursorPos);
                    }
                    
                    showToast("DATA PASTED", 'success');

                } catch (err) {
                    // This error really means "I can't read the system clipboard AND my internal buffer is empty"
                    showToast("ACCESS DENIED: USE CTRL+V", 'error');
                }
            }
            break;
        case 'share':
            const shareData = hasSelection 
                ? { title: 'Shared Text', text: selection }
                : { title: 'August Trung', text: 'Check out this futuristic portfolio', url: window.location.href };

            if (navigator.share) {
                try {
                    await navigator.share(shareData);
                    showToast("TRANSMISSION SENT", 'success');
                } catch (err) {
                    // Share canceled
                }
            } else {
                if (hasSelection) {
                     await navigator.clipboard.writeText(selection);
                     internalBuffer.current = selection;
                     showToast("TEXT COPIED", 'success');
                } else {
                     await navigator.clipboard.writeText(window.location.href);
                     showToast("URL COPIED", 'success');
                }
            }
            break;
    }
  };

  return (
    <>
        {/* Toast Notification */}
        {toastMsg && (
            <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[10000] animate-[fadeIn_0.3s_ease-out]">
                <div className={`backdrop-blur-md border px-6 py-3 rounded-full flex items-center gap-3 shadow-[0_0_20px_rgba(0,0,0,0.4)] ${
                    toastMsg.type === 'error' 
                    ? 'bg-red-900/80 border-red-500/50 text-red-200' 
                    : 'bg-black/80 border-brand-cyan/50 text-brand-cyan'
                }`}>
                    {toastMsg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} className="text-brand-pink" />}
                    <span className="font-mono text-xs font-bold tracking-widest">{toastMsg.text}</span>
                </div>
            </div>
        )}

        {/* Context Menu */}
        {visible && (
            <div 
                ref={menuRef}
                className="fixed z-[9999] w-64 bg-gray-900/95 backdrop-blur-xl border border-brand-cyan/30 rounded-lg shadow-[0_0_30px_rgba(0,0,0,0.8)] overflow-hidden animate-[fadeIn_0.2s_ease-out]"
                style={{ top: position.y, left: position.x }}
            >
                {/* Header */}
                <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex justify-between items-center">
                    <span className="text-[10px] font-mono text-brand-pink tracking-widest">
                        {hasSelection ? 'TEXT_MODE' : isInputTarget ? 'INPUT_MODE' : 'SYSTEM_MENU'}
                    </span>
                    <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse"></div>
                    </div>
                </div>

                {/* Menu Items */}
                <div className="p-2 space-y-1">
                    {/* Navigation Group */}
                    <button 
                        onClick={() => handleAction('back')}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan rounded transition-colors group text-left"
                    >
                        <ArrowLeft size={14} />
                        <span className="font-mono text-xs">GO_BACK</span>
                    </button>
                    
                    <button 
                        onClick={() => handleAction('refresh')}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan rounded transition-colors group text-left"
                    >
                        <RefreshCw size={14} className="group-hover:animate-spin" />
                        <span className="font-mono text-xs">RELOAD_SYSTEM</span>
                    </button>

                    <div className="h-[1px] bg-white/10 my-1 mx-2"></div>

                    {/* Edit Group - Always Visible, Disabled if N/A */}
                    <button 
                        onClick={() => handleAction('cut')}
                        disabled={!isInputTarget || !hasSelection}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded transition-colors group text-left ${
                            isInputTarget && hasSelection
                                ? 'text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan'
                                : 'text-gray-600 cursor-not-allowed'
                        }`}
                    >
                        <Scissors size={14} />
                        <span className="font-mono text-xs">CUT_DATA</span>
                    </button>

                    <button 
                        onClick={() => handleAction('copy')}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan rounded transition-colors group text-left"
                    >
                        <Copy size={14} />
                        <span className="font-mono text-xs">
                            {hasSelection ? 'COPY_SELECTION' : 'COPY_URL'}
                        </span>
                    </button>
                    
                    <button 
                        onClick={() => handleAction('paste')}
                        disabled={!isInputTarget}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded transition-colors group text-left ${
                            isInputTarget
                                ? 'text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan'
                                : 'text-gray-600 cursor-not-allowed'
                        }`}
                    >
                        <ClipboardPaste size={14} />
                        <span className="font-mono text-xs">PASTE_DATA</span>
                    </button>

                    <div className="h-[1px] bg-white/10 my-1 mx-2"></div>

                    <button 
                        onClick={() => handleAction('share')}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-brand-cyan/10 hover:text-brand-cyan rounded transition-colors group text-left"
                    >
                        <Share2 size={14} />
                        <span className="font-mono text-xs">SHARE_ACCESS</span>
                    </button>
                </div>
            </div>
        )}
    </>
  );
};

export default CustomContextMenu;