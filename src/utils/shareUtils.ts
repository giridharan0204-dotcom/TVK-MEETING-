/**
 * ============================================================================
 * 🌐 Universal Share Utilities (Cross-Host & Cross-Platform Safe)
 * ============================================================================
 * Provides bulletproof URL resolution, clipboard fallback, safe external
 * window navigation, and universal social sharing for all environments
 * (custom hosts, cloud run preview, iframes, mobile browsers, desktop).
 */

/**
 * Returns a clean, valid URL for sharing regardless of the current hosting environment.
 */
export function getAppShareUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://tvk-registration.web.app';
  }

  try {
    const loc = window.location;
    // Check if origin is valid and not "null" (which happens in sandboxed iframes)
    if (loc.origin && loc.origin !== 'null' && !loc.origin.startsWith('file://')) {
      const cleanPath = loc.pathname || '/';
      return `${loc.origin}${cleanPath}`;
    }
    if (loc.href && !loc.href.startsWith('about:') && !loc.href.startsWith('blob:')) {
      return loc.href.split('#')[0].split('?')[0];
    }
  } catch (err) {
    console.warn('Error resolving current window location for share:', err);
  }

  return 'https://tvk-registration.web.app';
}

/**
 * Robust cross-browser clipboard copy with execCommand fallback for
 * sandboxed iframes, non-HTTPS environments, and restricted permissions.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Try modern navigator.clipboard API if available in secure context
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (clipboardErr) {
      console.warn('Navigator clipboard writeText failed, attempting legacy execCommand fallback:', clipboardErr);
    }
  }

  // 2. Fallback: Create a hidden textarea and execute copy command
  if (typeof document !== 'undefined') {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      // Ensure the textarea is not visible or affecting layout
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      textArea.style.top = '-9999px';
      textArea.style.opacity = '0';
      textArea.style.pointerEvents = 'none';
      textArea.setAttribute('readonly', '');
      textArea.setAttribute('aria-hidden', 'true');
      
      document.body.appendChild(textArea);
      
      // Handle iOS selection range
      if (navigator.userAgent.match(/ipad|iphone/i)) {
        const range = document.createRange();
        range.selectNodeContents(textArea);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        textArea.setSelectionRange(0, 999999);
      } else {
        textArea.focus();
        textArea.select();
      }

      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    } catch (fallbackErr) {
      console.error('Fallback execCommand copy failed:', fallbackErr);
    }
  }

  return false;
}

/**
 * Safely opens an external link on any host, bypassing popup blockers and iframe sandbox limits.
 */
export function openSafeExternalLink(url: string): boolean {
  if (typeof window === 'undefined' || !url) return false;

  try {
    // Attempt standard window.open with security rel flags
    const openedWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (openedWindow && !openedWindow.closed && typeof openedWindow.closed !== 'undefined') {
      return true;
    }
  } catch (openErr) {
    console.warn('window.open was blocked or failed, attempting synthetic link click:', openErr);
  }

  // Fallback: Create and click an <a> element
  try {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
    }, 100);
    return true;
  } catch (linkErr) {
    console.error('Synthetic link click failed:', linkErr);
    try {
      // Last resort: navigate current window if user explicitly intended
      window.location.href = url;
      return true;
    } catch (navErr) {
      console.error('Navigation to URL failed:', navErr);
    }
  }

  return false;
}

/**
 * Checks if Web Share API is available and can share the given payload
 */
export function canNativeShare(data?: { title?: string; text?: string; url?: string }): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }

  if (typeof navigator.canShare === 'function' && data) {
    try {
      return navigator.canShare(data);
    } catch {
      return true;
    }
  }

  return true;
}

/**
 * Triggers native Web Share API with safe error handling and fallback detection.
 */
export async function shareViaNative(data: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<{ shared: boolean; cancelled: boolean; error?: string }> {
  if (!canNativeShare(data)) {
    return { shared: false, cancelled: false, error: 'Web Share not supported' };
  }

  try {
    await navigator.share({
      title: data.title || 'TVK Meeting Registration 2026',
      text: data.text || '',
      url: data.url || getAppShareUrl(),
    });
    return { shared: true, cancelled: false };
  } catch (err: any) {
    if (err && (err.name === 'AbortError' || err.message?.includes('abort') || err.message?.includes('cancel'))) {
      return { shared: false, cancelled: true };
    }
    console.warn('Native share failed:', err);
    return { shared: false, cancelled: false, error: err?.message || 'Share failed' };
  }
}

/**
 * Generates official universal WhatsApp share URL (compatible with Mobile App & WhatsApp Web)
 */
export function getWhatsAppShareUrl(text: string): string {
  const encoded = encodeURIComponent(text);
  return `https://api.whatsapp.com/send?text=${encoded}`;
}

/**
 * Generates X (Twitter) intent URL
 */
export function getTwitterShareUrl(text: string, url?: string, hashtags?: string[]): string {
  const tweetText = encodeURIComponent(text);
  const shareUrl = encodeURIComponent(url || getAppShareUrl());
  const tagString = hashtags && hashtags.length > 0 
    ? `&hashtags=${encodeURIComponent(hashtags.join(','))}` 
    : '';
  return `https://twitter.com/intent/tweet?text=${tweetText}&url=${shareUrl}${tagString}`;
}

/**
 * Generates Telegram share URL
 */
export function getTelegramShareUrl(text: string, url?: string): string {
  const encodedUrl = encodeURIComponent(url || getAppShareUrl());
  const encodedText = encodeURIComponent(text);
  return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
}

/**
 * Generates Facebook share dialog URL
 */
export function getFacebookShareUrl(url?: string, quote?: string): string {
  const encodedUrl = encodeURIComponent(url || getAppShareUrl());
  const quoteParam = quote ? `&quote=${encodeURIComponent(quote)}` : '';
  return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}${quoteParam}`;
}

/**
 * Generates Email share mailto link
 */
export function getEmailShareUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Generates SMS share link
 */
export function getSmsShareUrl(body: string): string {
  return `sms:?body=${encodeURIComponent(body)}`;
}
