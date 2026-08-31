import React from 'react';
import { 
  Instagram, 
  Facebook, 
  Youtube, 
  Twitter, 
  MessageCircle, 
  Globe, 
  ExternalLink,
  Sparkles,
  Radio
} from 'lucide-react';

interface SocialPlatform {
  id: string;
  name: string;
  badge: string;
  description: string;
  actionText: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    id: 'platform-x',
    name: 'X (Twitter)',
    badge: '@TVKVijayHQ',
    description: 'Follow official statements, press releases, and live party announcements.',
    actionText: 'Follow on X',
    url: 'https://x.com/tvkvijayhq',
    icon: Twitter,
  },
  {
    id: 'platform-instagram',
    name: 'Instagram',
    badge: '@tvkvijayhq',
    description: 'Explore photo galleries, rally highlights, and official visual updates.',
    actionText: 'Follow on Instagram',
    url: 'https://www.instagram.com/tvkvijayhq/',
    icon: Instagram,
  },
  {
    id: 'platform-youtube',
    name: 'YouTube',
    badge: '@TVKVijayHQ-Offl',
    description: 'Watch our latest speeches, live broadcasts, and official video coverage.',
    actionText: 'Subscribe on YouTube',
    url: 'https://www.youtube.com/@TVKVijayHQ-Offl',
    icon: Youtube,
  },
  {
    id: 'platform-facebook',
    name: 'Facebook',
    badge: '@TVKVijayHQ',
    description: 'Join the official party community page for updates and broadcast feeds.',
    actionText: 'Connect on Facebook',
    url: 'https://www.facebook.com/tvkvijayhq',
    icon: Facebook,
  },
  {
    id: 'platform-whatsapp',
    name: 'WhatsApp',
    badge: 'Official Channel',
    description: 'Get verified instant alerts, important news, and flash notifications directly.',
    actionText: 'Join WhatsApp Channel',
    url: 'https://whatsapp.com/channel/0029Va4KSyZH5JM4mqVYqU31',
    icon: MessageCircle,
  },
  {
    id: 'platform-website',
    name: 'Official Website',
    badge: 'tvkvijay.com',
    description: 'Visit the central Tamizhaga Vettri Kazhagam headquarters portal.',
    actionText: 'Visit Website',
    url: 'https://tvkvijay.com/',
    icon: Globe,
  },
];

export const ContactSection: React.FC = () => {
  return (
    <section 
      id="contact-section" 
      className="py-10 sm:py-12 md:py-16 w-full max-w-full bg-gradient-to-b from-[#380303]/90 via-[#300202]/95 to-[#240101] backdrop-blur-[2px] text-[#ffe600] border-t border-[#ffe600]/25 relative overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 md:mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3d0404] border border-[#ffe600]/40 text-[#ffe600] text-xs font-bold uppercase tracking-wider mb-2 sm:mb-2.5 shadow-xs">
            <Radio className="w-3.5 h-3.5 text-[#ffe600] animate-pulse" />
            <span>Official Digital Channels</span>
          </div>
          
          <h2 className="text-2xl xs:text-3xl sm:text-4xl font-black text-[#ffe600] tracking-tight font-display drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
            Connect With Us
          </h2>
          
          <p className="mt-2 text-xs xs:text-sm sm:text-base text-[#fff8cc]/90 font-medium">
            Follow Tamizhaga Vettri Kazhagam through our official verified platforms for live rally broadcasts and authentic announcements.
          </p>
        </div>

        {/* Official Platforms Grid with Refined Colors & Hover Lift */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4 max-w-7xl mx-auto">
          {SOCIAL_PLATFORMS.map((platform) => {
            const IconComponent = platform.icon;
            return (
              <a
                key={platform.id}
                id={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open TVK on ${platform.name} in a new tab`}
                className="group relative flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-[#3e0404] to-[#2e0202] border border-[#ffe600]/30 hover:border-[#ffe600] shadow-md hover:shadow-[0_10px_28px_rgba(255,230,0,0.25)] transition-all duration-300 transform hover:-translate-y-1.5 focus:outline-none focus:ring-2 focus:ring-[#ffe600] cursor-pointer"
              >
                {/* Platform Icon */}
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#260202] text-[#ffe600] flex items-center justify-center border border-[#ffe600]/35 group-hover:border-[#ffe600] group-hover:bg-[#ffe600] group-hover:text-[#380303] transition-all duration-300 shadow-inner mb-2.5 sm:mb-3">
                  <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:scale-115 group-hover:rotate-3" />
                </div>

                {/* Platform Name */}
                <h3 className="text-xs sm:text-sm font-black text-[#ffe600] tracking-tight group-hover:text-[#ffff20] transition-colors truncate max-w-full font-display">
                  {platform.name}
                </h3>

                {/* Platform Badge */}
                <span className="text-[10px] sm:text-[11px] text-[#fff8cc]/75 font-semibold truncate max-w-full mt-0.5 mb-2 sm:mb-2.5">
                  {platform.badge}
                </span>

                {/* Action Link & External Icon */}
                <div className="mt-auto pt-2 sm:pt-2.5 border-t border-[#ffe600]/20 w-full flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-black text-[#ffe600] group-hover:text-[#ffff20]">
                  <span>Visit</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </a>
            );
          })}
        </div>

      </div>
    </section>
  );
};


