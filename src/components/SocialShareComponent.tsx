import React, { useState } from 'react';
import { MeetingInfo, RegistrationRecord } from '../types';
import { 
  Share2, 
  MessageCircle, 
  Twitter,
  Copy,
  Check
} from 'lucide-react';
import { 
  getAppShareUrl, 
  openSafeExternalLink, 
  getWhatsAppShareUrl, 
  getTwitterShareUrl, 
  copyTextToClipboard 
} from '../utils/shareUtils';
import { SocialShareModal } from './SocialShareModal';

interface SocialShareComponentProps {
  meeting?: MeetingInfo;
  registrationRecord?: RegistrationRecord;
  title?: string;
  subtitle?: string;
  variant?: 'card' | 'compact' | 'banner';
}

export const SocialShareComponent: React.FC<SocialShareComponentProps> = ({
  meeting,
  registrationRecord,
  title = 'Invite Friends & Cadre',
  subtitle = 'Share the official meeting invitation on WhatsApp & X (Twitter) with one click',
  variant = 'card',
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl = getAppShareUrl();

  const defaultMessage = registrationRecord 
    ? `🎉 I have registered for the TVK State Assembly with Thalapathy Vijay (Pass ID: ${registrationRecord.registrationId})! Get your attendee pass here: ${shareUrl}`
    : `🚨 Official Invitation: Join TVK State Assembly with President Thalapathy Vijay at ${meeting?.venue || 'Vikravandi'} on ${meeting?.date || 'Sunday, Oct 25, 2026'}. Register your entry pass: ${shareUrl}`;

  const waUrl = getWhatsAppShareUrl(defaultMessage);
  const tweetText = registrationRecord 
    ? `🎉 I registered for the TVK State Assembly with Thalapathy Vijay (Pass ID: ${registrationRecord.registrationId})! Book your pass:`
    : `🚨 Join Tamizhaga Vettri Kazhagam (TVK) State Assembly with President Thalapathy Vijay! Register free attendee pass:`;
  const twitterUrl = getTwitterShareUrl(
    tweetText, 
    shareUrl, 
    ['TVK', 'TamizhagaVettriKazhagam', 'TVKVijay', 'TVK2026']
  );

  if (variant === 'compact') {
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <a
            id="quick-share-whatsapp-compact"
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs rounded-full shadow-xs transition-all cursor-pointer transform hover:scale-105 no-underline"
            title="Share to WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>

          <a
            id="quick-share-twitter-compact"
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-black hover:bg-neutral-900 border border-[#ffe600]/40 text-[#ffe600] font-bold text-xs rounded-full shadow-xs transition-all cursor-pointer transform hover:scale-105 no-underline"
            title="Share to Twitter / X"
          >
            <Twitter className="w-3.5 h-3.5" />
            <span>X (Twitter)</span>
          </a>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#ffe600]/20 hover:bg-[#ffe600]/30 text-[#ffe600] border border-[#ffe600]/40 font-bold text-xs rounded-full shadow-xs transition-all cursor-pointer"
            title="More Share Options"
          >
            <Share2 className="w-3 h-3" />
            <span>More</span>
          </button>
        </div>

        <SocialShareModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          meeting={meeting}
          registrationRecord={registrationRecord}
        />
      </>
    );
  }

  return (
    <>
      <div className="w-full bg-gradient-to-r from-[#320202] via-[#3d0404] to-[#320202] rounded-2xl border-2 border-[#ffe600]/40 p-4 sm:p-6 shadow-lg text-[#ffe600] transition-all hover:border-[#ffe600]/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Left: Info */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ffe600] text-[#3d0404] text-[10px] font-black uppercase tracking-wider">
                <Share2 className="w-3 h-3" />
                Share & Invite
              </span>
              <span className="text-xs font-bold text-[#fff8cc]/75 font-tamil hidden sm:inline">
                நண்பர்களை அழைக்கவும்
              </span>
            </div>

            <h3 className="text-base sm:text-xl font-black text-[#ffe600] font-display">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-[#fff8cc]/85 max-w-xl font-medium">
              {subtitle}
            </p>
          </div>

          {/* Right: Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* WhatsApp */}
            <a
              id="quick-share-whatsapp-btn"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] active:scale-98 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all duration-150 cursor-pointer transform hover:-translate-y-0.5 no-underline"
            >
              <MessageCircle className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>WhatsApp</span>
            </a>

            {/* Twitter */}
            <a
              id="quick-share-twitter-btn"
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-black hover:bg-neutral-900 border border-[#ffe600]/50 hover:border-[#ffe600] active:scale-98 text-[#ffe600] font-black text-xs sm:text-sm rounded-xl shadow-md transition-all duration-150 cursor-pointer transform hover:-translate-y-0.5 no-underline"
            >
              <Twitter className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>X (Twitter)</span>
            </a>

            {/* Copy / More Options */}
            <button
              id="quick-share-more-btn"
              type="button"
              onClick={() => setModalOpen(true)}
              className="group flex items-center gap-1.5 px-3.5 py-2.5 bg-[#4a0606] hover:bg-[#5a0707] border border-[#ffe600]/40 text-[#ffe600] font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all duration-150 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#ffe600]" />
              <span>More</span>
            </button>
          </div>

        </div>
      </div>

      <SocialShareModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        meeting={meeting}
        registrationRecord={registrationRecord}
      />
    </>
  );
};
