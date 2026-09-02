import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MeetingInfo, RegistrationRecord } from '../types';
import { 
  X, 
  Share2, 
  Copy, 
  Check, 
  Send, 
  Twitter, 
  MessageCircle, 
  Globe, 
  Flame,
  Languages,
  CheckCircle2,
  ExternalLink,
  Mail,
  Smartphone
} from 'lucide-react';
import { 
  getAppShareUrl, 
  copyTextToClipboard, 
  shareViaNative, 
  getWhatsAppShareUrl, 
  getTwitterShareUrl, 
  getTelegramShareUrl, 
  getFacebookShareUrl, 
  getEmailShareUrl, 
  getSmsShareUrl
} from '../utils/shareUtils';
import { motion, AnimatePresence } from 'motion/react';

interface SocialShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting?: MeetingInfo;
  registrationRecord?: RegistrationRecord;
}

export const SocialShareModal: React.FC<SocialShareModalProps> = ({
  isOpen,
  onClose,
  meeting,
  registrationRecord,
}) => {
  const [mounted, setMounted] = useState(false);
  const shareUrl = getAppShareUrl();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-filled Message Templates
  const defaultTemplates = [
    {
      id: 'official-en',
      label: 'English Official',
      badge: 'Official',
      icon: Globe,
      text: `🚨 Official Invitation: Join Tamizhaga Vettri Kazhagam (TVK) State Assembly with President Thalapathy Vijay!\n📅 Date: ${meeting?.date || 'Sunday, Oct 25, 2026'}\n📍 Venue: ${meeting?.venue || 'Vikravandi, Viluppuram'}\n🎟️ Register your free attendee pass now:`,
    },
    {
      id: 'tamil-official',
      label: 'தமிழ் அழைப்பு',
      badge: 'தமிழ்',
      icon: Languages,
      text: `🚩 தமிழக வெற்றிக் கழகத்தின் மாநில மாநாடு!\nதலைவர் தளபதி விஜய் அவர்களின் வரலாற்று சிறப்புமிக்க உரை.\n📅 தேதி: ${meeting?.date || 'Sunday, Oct 25, 2026'}\n📍 இடம்: ${meeting?.venue || 'விக்ரவாண்டி, விழுப்புரம்'}\n👉 உங்கள் இலவச நுழைவுச் சீட்டை உடனே பதிவு செய்யுங்கள்:`,
    },
    {
      id: 'youth-viral',
      label: 'Youth & Cadre',
      badge: 'Energetic',
      icon: Flame,
      text: `⚡ Tamizhaga Vettri Kazhagam (TVK) Grand Assembly 2026! Be part of the revolutionary change with Thalapathy Vijay.\n🔥 Entry pass booking is live — secure yours before slots fill up:`,
    },
    ...(registrationRecord ? [{
      id: 'attendee-share',
      label: 'Pass Confirmed',
      badge: 'Attendee',
      icon: CheckCircle2,
      text: `🎉 I have successfully registered my attendee pass for the TVK State Assembly (ID: ${registrationRecord.registrationId})! Join me at the grand convention with Thalapathy Vijay. Register here:`,
    }] : [])
  ];

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    registrationRecord ? 'attendee-share' : 'official-en'
  );
  const [customMessage, setCustomMessage] = useState<string>(defaultTemplates[0].text);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Update text when template changes
  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const found = defaultTemplates.find(t => t.id === templateId);
    if (found) {
      setCustomMessage(found.text);
    }
  };

  // Sync if meeting or record changes
  useEffect(() => {
    if (registrationRecord) {
      setSelectedTemplateId('attendee-share');
      setCustomMessage(`🎉 I have successfully registered my attendee pass for the TVK State Assembly (ID: ${registrationRecord.registrationId})! Join me at the grand convention with Thalapathy Vijay. Register here:`);
    } else {
      setCustomMessage(defaultTemplates[0].text);
    }
  }, [meeting?.id, registrationRecord?.registrationId]);

  // Combined full share message (custom message + link)
  const fullShareText = `${customMessage.trim()}\n${shareUrl}`;

  // Generated Social URLs
  const whatsappUrl = getWhatsAppShareUrl(fullShareText);
  const twitterUrl = getTwitterShareUrl(
    customMessage.trim(), 
    shareUrl, 
    ['TVK', 'TamizhagaVettriKazhagam', 'TVKVijay', 'TVKAssembly2026']
  );
  const telegramUrl = getTelegramShareUrl(customMessage.trim(), shareUrl);
  const facebookUrl = getFacebookShareUrl(shareUrl, customMessage.trim());
  const emailUrl = getEmailShareUrl(meeting?.title || 'Invitation to TVK State Assembly 2026', fullShareText);
  const smsUrl = getSmsShareUrl(fullShareText);

  // Native Web Share API Handler
  const handleNativeShare = async () => {
    const result = await shareViaNative({
      title: meeting?.title || 'TVK Meeting Registration 2026',
      text: customMessage.trim(),
      url: shareUrl,
    });

    if (result.shared) {
      setShareFeedback('Shared successfully!');
      setTimeout(() => setShareFeedback(null), 3000);
    } else if (!result.cancelled) {
      await handleCopyLink();
      setShareFeedback('Link copied to clipboard!');
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  // Copy Link Handler
  const handleCopyLink = async () => {
    const success = await copyTextToClipboard(shareUrl);
    if (success) {
      setCopiedLink(true);
      setShareFeedback('Link copied to clipboard!');
      setTimeout(() => {
        setCopiedLink(false);
        setShareFeedback(null);
      }, 2500);
    }
  };

  // Copy Full Message Handler
  const handleCopyFullMessage = async () => {
    const success = await copyTextToClipboard(fullShareText);
    if (success) {
      setCopiedMessage(true);
      setShareFeedback('Full message & link copied to clipboard!');
      setTimeout(() => {
        setCopiedMessage(false);
        setShareFeedback(null);
      }, 2500);
    }
  };

  if (!isOpen || !mounted || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <div 
        id="tvk-social-share-portal-backdrop"
        className="fixed inset-0 z-[999999] overflow-y-auto bg-black/85 backdrop-blur-md p-3 sm:p-4 md:p-6 flex items-center justify-center min-h-screen"
        onClick={onClose}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <motion.div 
          id="tvk-social-share-portal-dialog"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative w-full max-w-xl sm:max-w-2xl max-h-[90vh] bg-gradient-to-b from-[#3d0404] via-[#320202] to-[#240101] rounded-2xl sm:rounded-3xl border-2 border-[#ffe600]/40 shadow-[0_25px_70px_rgba(0,0,0,0.95)] text-[#ffe600] my-auto overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-[#2c0202] via-[#3a0404] to-[#2c0202] px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#ffe600]/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#ffe600] text-[#3d0404] flex items-center justify-center font-black shadow-md shrink-0">
                <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-black text-[#ffe600] font-display tracking-tight leading-tight">
                  Share Meeting Invitation
                </h2>
                <p className="text-[11px] sm:text-xs text-[#fff8cc]/80 font-medium">
                  Invite friends and cadre across WhatsApp, Twitter, and Social Apps
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-full text-[#ffe600]/70 hover:text-[#ffe600] hover:bg-[#520606] transition-colors cursor-pointer shrink-0 ml-2"
              aria-label="Close share dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1 custom-scrollbar">
            
            {/* Quick 1-Click Action Buttons for WhatsApp & Twitter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]">
                  Instant Share Channels:
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/70">
                  Tap to launch directly
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {/* WhatsApp Share Anchor Link */}
                <a
                  id="share-modal-whatsapp-link"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 bg-[#25D366] hover:bg-[#20bd5a] active:scale-98 text-white font-black text-sm rounded-xl sm:rounded-2xl shadow-md transition-all duration-150 cursor-pointer no-underline"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 transition-transform group-hover:scale-110" />
                    <div className="text-left leading-tight">
                      <span className="block text-[10px] uppercase font-extrabold opacity-90">Open & Share</span>
                      <span className="text-sm sm:text-base font-black">WhatsApp</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                {/* Twitter / X Share Anchor Link */}
                <a
                  id="share-modal-twitter-link"
                  href={twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 bg-[#000000] hover:bg-[#111111] border border-[#ffe600]/40 hover:border-[#ffe600] active:scale-98 text-[#ffe600] font-black text-sm rounded-xl sm:rounded-2xl shadow-md transition-all duration-150 cursor-pointer no-underline"
                >
                  <div className="flex items-center gap-3">
                    <Twitter className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-[#ffe600] transition-transform group-hover:scale-110" />
                    <div className="text-left leading-tight">
                      <span className="block text-[10px] uppercase font-extrabold text-[#fff8cc]/80">Post to</span>
                      <span className="text-sm sm:text-base font-black text-[#ffe600]">X (Twitter)</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 opacity-80 text-[#ffe600] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Preset Message Templates Selector */}
            <div className="space-y-2">
              <label className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600] flex items-center justify-between">
                <span>Choose Invitation Template:</span>
                <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/70 normal-case font-medium">Click to change text</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                {defaultTemplates.map((template) => {
                  const IconComponent = template.icon;
                  const isSelected = selectedTemplateId === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => handleSelectTemplate(template.id)}
                      className={`p-2 sm:p-2.5 rounded-xl text-left border transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[56px] ${
                        isSelected
                          ? 'bg-[#ffe600] text-[#380303] border-[#ffe600] font-black shadow-md scale-102'
                          : 'bg-[#2a0202] text-[#fff8cc] border-[#ffe600]/30 hover:border-[#ffe600]/60 hover:bg-[#3d0404]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-[#380303]' : 'text-[#ffe600]'}`} />
                        <span className={`text-[8px] uppercase px-1.5 py-0.2 rounded-full font-bold ${
                          isSelected ? 'bg-[#380303] text-[#ffe600]' : 'bg-[#4a0606] text-[#fff8cc]'
                        }`}>
                          {template.badge}
                        </span>
                      </div>
                      <span className="text-[11px] sm:text-xs font-bold truncate w-full">{template.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editable Custom Message Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="custom-share-message" className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#ffe600]">
                  Pre-Filled Message Preview:
                </label>
                <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/80 font-mono">
                  {customMessage.length} chars
                </span>
              </div>

              <div className="relative">
                <textarea
                  id="custom-share-message"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#260202] border-2 border-[#ffe600]/40 focus:border-[#ffe600] focus:ring-2 focus:ring-[#ffe600]/30 text-xs sm:text-sm text-[#fff8cc] placeholder-[#fff8cc]/40 resize-none font-sans leading-relaxed focus:outline-none transition-all"
                  placeholder="Type your custom invitation message here..."
                />
                <div className="absolute bottom-2 right-2.5 text-[9px] sm:text-[10px] text-[#ffe600]/70 bg-[#1e0101] px-2 py-0.5 rounded border border-[#ffe600]/20 font-bold">
                  Link attached automatically
                </div>
              </div>
            </div>

            {/* Direct Link & Copy Action Controls */}
            <div className="pt-2 border-t border-[#ffe600]/25 space-y-3">
              {/* Direct URL copy field */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#260202] border border-[#ffe600]/40 text-[11px] sm:text-xs text-[#fff8cc] font-mono truncate">
                  <Globe className="w-3.5 h-3.5 text-[#ffe600] shrink-0" />
                  <span className="truncate">{shareUrl}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id="copy-share-link-btn"
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 sm:flex-initial px-3.5 py-2 bg-[#4a0606] hover:bg-[#5a0707] text-[#ffe600] font-bold text-xs rounded-xl border border-[#ffe600]/50 hover:border-[#ffe600] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs min-h-[36px]"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#ffe600]" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <button
                    id="copy-full-message-btn"
                    type="button"
                    onClick={handleCopyFullMessage}
                    className="flex-1 sm:flex-initial px-3.5 py-2 bg-[#ffe600] hover:bg-[#ffff20] text-[#380303] font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[36px]"
                  >
                    {copiedMessage ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#380303]" />
                        <span>Message Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#380303]" />
                        <span>Copy Full Message</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Other Channel Buttons: Telegram, Facebook, SMS, Email, Native Share */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/70 font-semibold">Other Apps:</span>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 sm:px-3 py-1.5 bg-[#229ED9]/20 hover:bg-[#229ED9]/30 text-[#fff8cc] hover:text-white border border-[#229ED9]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 no-underline"
                  >
                    <Send className="w-3 h-3 text-[#229ED9]" />
                    <span>Telegram</span>
                  </a>

                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 sm:px-3 py-1.5 bg-[#1877F2]/20 hover:bg-[#1877F2]/30 text-[#fff8cc] hover:text-white border border-[#1877F2]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 no-underline"
                  >
                    <Globe className="w-3 h-3 text-[#1877F2]" />
                    <span>Facebook</span>
                  </a>

                  <a
                    href={emailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 sm:px-3 py-1.5 bg-[#ffe600]/15 hover:bg-[#ffe600]/25 text-[#ffe600] border border-[#ffe600]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 no-underline"
                  >
                    <Mail className="w-3 h-3 text-[#ffe600]" />
                    <span>Email</span>
                  </a>

                  <a
                    href={smsUrl}
                    className="px-2.5 sm:px-3 py-1.5 bg-[#ffe600]/15 hover:bg-[#ffe600]/25 text-[#ffe600] border border-[#ffe600]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 no-underline"
                  >
                    <Smartphone className="w-3 h-3 text-[#ffe600]" />
                    <span>SMS</span>
                  </a>

                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="px-2.5 sm:px-3 py-1.5 bg-[#ffe600] text-[#380303] hover:bg-[#ffff20] rounded-lg text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Share2 className="w-3 h-3 text-[#380303]" />
                      <span>Device Share</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Status Feedback Banner */}
              {shareFeedback && (
                <div className="p-2.5 rounded-xl bg-[#2e0303] border border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <Check className="w-4 h-4 text-green-400 shrink-0" />
                  <span>{shareFeedback}</span>
                </div>
              )}
            </div>

          </div>

          {/* Footer bar */}
          <div className="bg-[#240101] px-4 sm:px-6 py-2.5 sm:py-3 border-t border-[#ffe600]/25 flex items-center justify-between text-[10px] sm:text-[11px] text-[#fff8cc]/75 font-medium shrink-0">
            <span>* Direct web and app redirects configured for instant sharing.</span>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-black text-[#ffe600] hover:underline cursor-pointer py-1 px-2"
            >
              Done
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
