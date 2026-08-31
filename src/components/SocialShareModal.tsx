import React, { useState, useEffect } from 'react';
import { MeetingInfo, RegistrationRecord } from '../types';
import { 
  X, 
  Share2, 
  Copy, 
  Check, 
  Send, 
  Sparkles, 
  Twitter, 
  MessageCircle, 
  Globe, 
  Calendar, 
  MapPin, 
  Flame,
  Languages,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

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
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://tvk-registration.web.app';
  const shareUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : currentOrigin;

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
      label: 'தமிழ் அழைப்பிதழ்',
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

  // WhatsApp Share Handler
  const handleWhatsAppShare = () => {
    const encoded = encodeURIComponent(fullShareText);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  // Twitter / X Share Handler
  const handleTwitterShare = () => {
    const tweetText = encodeURIComponent(customMessage.trim());
    const tweetUrl = encodeURIComponent(shareUrl);
    const hashtags = encodeURIComponent('TVK,TamizhagaVettriKazhagam,TVKVijay,TVKAssembly2026');
    const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}&hashtags=${hashtags}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  };

  // Telegram Share Handler
  const handleTelegramShare = () => {
    const text = encodeURIComponent(customMessage.trim());
    const url = encodeURIComponent(shareUrl);
    const telegramUrl = `https://t.me/share/url?url=${url}&text=${text}`;
    window.open(telegramUrl, '_blank', 'noopener,noreferrer');
  };

  // Facebook Share Handler
  const handleFacebookShare = () => {
    const url = encodeURIComponent(shareUrl);
    const quote = encodeURIComponent(customMessage.trim());
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`;
    window.open(fbUrl, '_blank', 'noopener,noreferrer');
  };

  // Native Web Share API Handler
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: meeting?.title || 'TVK Meeting Registration 2026',
          text: customMessage.trim(),
          url: shareUrl,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  // Copy Link Handler
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Copy Full Message Handler
  const handleCopyFullMessage = () => {
    navigator.clipboard.writeText(fullShareText);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-gradient-to-b from-[#3d0404] via-[#320202] to-[#240101] rounded-3xl border-2 border-[#ffe600]/40 shadow-[0_20px_60px_rgba(0,0,0,0.8)] text-[#ffe600] overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-[#2c0202] via-[#3a0404] to-[#2c0202] px-6 py-5 border-b border-[#ffe600]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ffe600] text-[#3d0404] flex items-center justify-center font-black shadow-md">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#ffe600] font-display tracking-tight">
                Share Meeting Invitation
              </h2>
              <p className="text-xs text-[#fff8cc]/80 font-medium">
                Spread the word on WhatsApp & Twitter with customized invitation messages
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#ffe600]/70 hover:text-[#ffe600] hover:bg-[#520606] transition-colors cursor-pointer"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-7 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Quick 1-Click Action Buttons for WhatsApp & Twitter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* WhatsApp Share Button */}
            <button
              id="share-modal-whatsapp-btn"
              onClick={handleWhatsAppShare}
              className="group flex items-center justify-center gap-3 px-6 py-4 bg-[#25D366] hover:bg-[#20bd5a] active:scale-98 text-white font-black text-sm sm:text-base rounded-2xl shadow-[0_4px_20px_rgba(37,211,102,0.35)] transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-6 h-6 shrink-0 transition-transform group-hover:scale-110" />
              <div className="text-left leading-tight">
                <span className="block text-xs uppercase font-extrabold opacity-90">Share Direct</span>
                <span className="text-base font-black">WhatsApp</span>
              </div>
              <ExternalLink className="w-4 h-4 ml-auto opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>

            {/* Twitter / X Share Button */}
            <button
              id="share-modal-twitter-btn"
              onClick={handleTwitterShare}
              className="group flex items-center justify-center gap-3 px-6 py-4 bg-[#000000] hover:bg-[#111111] border border-[#ffe600]/40 hover:border-[#ffe600] active:scale-98 text-[#ffe600] font-black text-sm sm:text-base rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5"
            >
              <Twitter className="w-6 h-6 shrink-0 text-[#ffe600] transition-transform group-hover:scale-110" />
              <div className="text-left leading-tight">
                <span className="block text-xs uppercase font-extrabold text-[#fff8cc]/80">Post on</span>
                <span className="text-base font-black text-[#ffe600]">X (Twitter)</span>
              </div>
              <ExternalLink className="w-4 h-4 ml-auto opacity-75 text-[#ffe600] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

          {/* Preset Message Templates Selector */}
          <div className="space-y-2.5">
            <label className="text-xs font-black uppercase tracking-wider text-[#ffe600] flex items-center justify-between">
              <span>Choose Pre-Filled Message Template:</span>
              <span className="text-[11px] text-[#fff8cc]/70 normal-case font-medium">Click to apply template</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {defaultTemplates.map((template) => {
                const IconComponent = template.icon;
                const isSelected = selectedTemplateId === template.id;
                return (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template.id)}
                    className={`p-2.5 rounded-xl text-left border transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#ffe600] text-[#380303] border-[#ffe600] font-black shadow-md scale-102'
                        : 'bg-[#2a0202] text-[#fff8cc] border-[#ffe600]/30 hover:border-[#ffe600]/60 hover:bg-[#3d0404]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-[#380303]' : 'text-[#ffe600]'}`} />
                      <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected ? 'bg-[#380303] text-[#ffe600]' : 'bg-[#4a0606] text-[#fff8cc]'
                      }`}>
                        {template.badge}
                      </span>
                    </div>
                    <span className="text-xs font-bold truncate w-full">{template.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editable Custom Message Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="custom-share-message" className="text-xs font-black uppercase tracking-wider text-[#ffe600]">
                Customize Your Pre-Filled Message:
              </label>
              <span className="text-[11px] text-[#fff8cc]/80 font-mono">
                {customMessage.length} characters
              </span>
            </div>

            <div className="relative">
              <textarea
                id="custom-share-message"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 rounded-2xl bg-[#260202] border-2 border-[#ffe600]/40 focus:border-[#ffe600] focus:ring-2 focus:ring-[#ffe600]/30 text-sm text-[#fff8cc] placeholder-[#fff8cc]/40 resize-none font-sans leading-relaxed focus:outline-none transition-all"
                placeholder="Type your custom invitation message here..."
              />
              <div className="absolute bottom-2.5 right-3 text-[10px] text-[#ffe600]/60 bg-[#1e0101] px-2 py-0.5 rounded-md border border-[#ffe600]/20 font-bold">
                Link will be attached
              </div>
            </div>
          </div>

          {/* Direct Link & Secondary Sharing Options */}
          <div className="pt-2 border-t border-[#ffe600]/25 space-y-3">
            {/* Direct URL copy field */}
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#260202] border border-[#ffe600]/40 text-xs text-[#fff8cc] font-mono truncate">
                <Globe className="w-4 h-4 text-[#ffe600] shrink-0" />
                <span className="truncate">{shareUrl}</span>
              </div>

              <button
                id="copy-share-link-btn"
                onClick={handleCopyLink}
                className="px-4 py-2.5 bg-[#4a0606] hover:bg-[#5a0707] text-[#ffe600] font-bold text-xs rounded-xl border border-[#ffe600]/50 hover:border-[#ffe600] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-green-400" />
                    <span className="text-green-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#ffe600]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                id="copy-full-message-btn"
                onClick={handleCopyFullMessage}
                className="px-4 py-2.5 bg-[#ffe600] hover:bg-[#ffff20] text-[#380303] font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                {copiedMessage ? (
                  <>
                    <Check className="w-4 h-4 text-[#380303]" />
                    <span>Message Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#380303]" />
                    <span>Copy Message & Link</span>
                  </>
                )}
              </button>
            </div>

            {/* Other Channel Buttons: Telegram, Facebook, Native Share */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#fff8cc]/70 font-semibold">Also share via:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTelegramShare}
                  className="px-3 py-1.5 bg-[#229ED9]/20 hover:bg-[#229ED9]/30 text-[#fff8cc] hover:text-white border border-[#229ED9]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-[#229ED9]" />
                  <span>Telegram</span>
                </button>

                <button
                  onClick={handleFacebookShare}
                  className="px-3 py-1.5 bg-[#1877F2]/20 hover:bg-[#1877F2]/30 text-[#fff8cc] hover:text-white border border-[#1877F2]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1877F2]" />
                  <span>Facebook</span>
                </button>

                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    onClick={handleNativeShare}
                    className="px-3 py-1.5 bg-[#ffe600]/15 hover:bg-[#ffe600]/25 text-[#ffe600] border border-[#ffe600]/40 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#ffe600]" />
                    <span>More Options</span>
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Footer info note */}
        <div className="bg-[#240101] px-6 py-3.5 border-t border-[#ffe600]/25 flex items-center justify-between text-[11px] text-[#fff8cc]/75 font-medium">
          <span>* Instant link verification enabled for all WhatsApp and Twitter invitations.</span>
          <button
            onClick={onClose}
            className="text-xs font-black text-[#ffe600] hover:underline cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
