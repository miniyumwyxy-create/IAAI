import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Static builders data
const buildersData = [
  {
    id: 1,
    name: 'Jason Zhao',
    nameZh: 'Jason Zhao',
    title: 'Founder',
    titleZh: '创始人',
    quote: 'Redefining visual creation in the age of AI.',
    quoteZh: '站在 AI 时代前沿，重构影像创作规则。',
    joinDate: '2025-11-27',
    avatar: null,
  },
  {
    id: 2,
    name: 'Octal',
    nameZh: 'Octal',
    title: 'Lead & Key Node of the Thousand-Person Film Project',
    titleZh: '千人电影项目负责人&关键节点',
    quote: "When technology converges, only perception gives images their unique wings. Let's break beyond the boundaries of cinema and explore a wholly new visual language.",
    quoteZh: '当技术趋于一致，唯有感知赋予影像独特的羽翼，让我们超越电影的边界，探索全新的视觉语言。',
    joinDate: '2026-01-09',
    avatar: null,
  },
  {
    id: 3,
    name: 'Serena Wang',
    nameZh: '王雅馨雨',
    title: 'Social Platforms & Web Lead',
    titleZh: 'IAAI 社交平台与网站负责人',
    quote: 'Translating ideas into narratives that can be seen, understood, and shared.',
    quoteZh: '让理念被看见、被理解，并持续传播。',
    joinDate: '2026-01-09',
    avatar: null,
  },
];

export default function BuildersTimeline() {
  const { t, language } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return date.toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', options);
  };

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-900/5 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {t.builders.title}
          </h2>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            {t.builders.subtitle}
          </p>
        </motion.div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Navigation Buttons */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-3 bg-gray-900/80 backdrop-blur-sm rounded-full text-white/80 hover:text-white hover:bg-gray-800 transition-all duration-300 shadow-lg -ml-4 hidden md:flex items-center justify-center"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-3 bg-gray-900/80 backdrop-blur-sm rounded-full text-white/80 hover:text-white hover:bg-gray-800 transition-all duration-300 shadow-lg -mr-4 hidden md:flex items-center justify-center"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Scrollable Timeline */}
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide scroll-smooth px-4 md:px-12"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {buildersData.map((builder, index) => (
              <motion.div
                key={builder.id}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onMouseEnter={() => setHoveredId(builder.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="flex-shrink-0 w-[320px] md:w-[380px]"
              >
                {/* Timeline Node */}
                <div className="relative">
                  {/* Connecting Line */}
                  <div className="absolute top-6 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500/50 via-purple-500/50 to-blue-500/50" />
                  
                  {/* Node Dot */}
                  <motion.div
                    animate={{
                      scale: hoveredId === builder.id ? 1.3 : 1,
                      boxShadow: hoveredId === builder.id 
                        ? '0 0 30px rgba(59, 130, 246, 0.6)' 
                        : '0 0 15px rgba(59, 130, 246, 0.3)',
                    }}
                    className="relative z-10 w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center"
                  >
                    <div className="w-4 h-4 rounded-full bg-white" />
                  </motion.div>

                  {/* Date */}
                  <motion.p
                    animate={{
                      scale: hoveredId === builder.id ? 1.1 : 1,
                    }}
                    className="text-center text-blue-400 text-sm font-medium mt-3 mb-4"
                  >
                    {formatDate(builder.joinDate)}
                  </motion.p>
                </div>

                {/* Card */}
                <motion.div
                  animate={{
                    scale: hoveredId === builder.id ? 1.02 : 1,
                    y: hoveredId === builder.id ? -5 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-blue-500/30 transition-all duration-300"
                >
                  {/* Avatar Placeholder */}
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                    <span className="text-2xl font-bold text-white/80">
                      {(language === 'zh' ? builder.nameZh : builder.name).charAt(0)}
                    </span>
                  </div>

                  {/* Name */}
                  <motion.h3
                    animate={{
                      fontSize: hoveredId === builder.id ? '1.375rem' : '1.25rem',
                    }}
                    className="text-center font-bold text-white mb-1 transition-all duration-300"
                  >
                    {language === 'zh' ? builder.nameZh : builder.name}
                  </motion.h3>

                  {/* Title */}
                  <motion.p
                    animate={{
                      fontSize: hoveredId === builder.id ? '0.9rem' : '0.875rem',
                    }}
                    className="text-center text-blue-400 mb-4 transition-all duration-300"
                  >
                    {language === 'zh' ? builder.titleZh : builder.title}
                  </motion.p>

                  {/* Quote */}
                  <motion.p
                    animate={{
                      fontSize: hoveredId === builder.id ? '0.95rem' : '0.875rem',
                    }}
                    className="text-white/60 text-center italic leading-relaxed transition-all duration-300"
                  >
                    "{language === 'zh' ? builder.quoteZh : builder.quote}"
                  </motion.p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom scrollbar hide styles */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}
