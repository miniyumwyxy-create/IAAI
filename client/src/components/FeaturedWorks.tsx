import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'wouter';
import { Play, Eye, Heart, ArrowRight } from 'lucide-react';
import ShareButton from '@/components/ShareButton';
import { Button } from '@/components/ui/button';

// Sample works data - will be replaced with API data
const sampleWorks = [
  {
    id: 1,
    title: 'AI科幻短片：星际穿越',
    titleEn: 'AI Sci-Fi: Interstellar Journey',
    coverImage: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=600&h=400&fit=crop',
    type: 'short_film',
    duration: '3:45',
    views: 12500,
    likes: 890,
    creator: 'Alex Chen',
  },
  {
    id: 2,
    title: '品牌宣传片：未来科技',
    titleEn: 'Brand Film: Future Tech',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop',
    type: 'commercial',
    duration: '1:30',
    views: 8900,
    likes: 567,
    creator: 'Sarah Liu',
  },
  {
    id: 3,
    title: 'AI动画：梦境花园',
    titleEn: 'AI Animation: Dream Garden',
    coverImage: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=600&h=400&fit=crop',
    type: 'animation',
    duration: '2:15',
    views: 15600,
    likes: 1200,
    creator: 'Mike Wang',
  },
  {
    id: 4,
    title: '社交媒体创意：城市节奏',
    titleEn: 'Social Media: Urban Rhythm',
    coverImage: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&h=400&fit=crop',
    type: 'social_media',
    duration: '0:45',
    views: 25000,
    likes: 2100,
    creator: 'Emma Zhang',
  },
  {
    id: 5,
    title: 'AI视觉艺术：抽象宇宙',
    titleEn: 'AI Visual Art: Abstract Universe',
    coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600&h=400&fit=crop',
    type: 'video',
    duration: '4:20',
    views: 9800,
    likes: 780,
    creator: 'David Kim',
  },
  {
    id: 6,
    title: '产品展示：智能设备',
    titleEn: 'Product Showcase: Smart Device',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop',
    type: 'commercial',
    duration: '1:00',
    views: 7500,
    likes: 450,
    creator: 'Lisa Park',
  },
  {
    id: 7,
    title: 'AI纪录片：自然之声',
    titleEn: 'AI Documentary: Voice of Nature',
    coverImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&h=400&fit=crop',
    type: 'short_film',
    duration: '5:30',
    views: 11200,
    likes: 920,
    creator: 'Tom Wilson',
  },
  {
    id: 8,
    title: 'Web3创意：数字艺术',
    titleEn: 'Web3 Creative: Digital Art',
    coverImage: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=600&h=400&fit=crop',
    type: 'web3',
    duration: '2:00',
    views: 6300,
    likes: 540,
    creator: 'Nina Chen',
  },
  {
    id: 9,
    title: 'AI音乐视频：电子梦境',
    titleEn: 'AI Music Video: Electronic Dreams',
    coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop',
    type: 'video',
    duration: '3:15',
    views: 18900,
    likes: 1560,
    creator: 'Jack Ma',
  },
  {
    id: 10,
    title: 'AI时尚短片：未来穿搭',
    titleEn: 'AI Fashion: Future Style',
    coverImage: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600&h=400&fit=crop',
    type: 'commercial',
    duration: '1:45',
    views: 14200,
    likes: 1100,
    creator: 'Sophie Lee',
  },
  {
    id: 11,
    title: 'AI建筑可视化',
    titleEn: 'AI Architecture Visualization',
    coverImage: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&h=400&fit=crop',
    type: 'animation',
    duration: '2:30',
    views: 8700,
    likes: 670,
    creator: 'Ryan Zhou',
  },
  {
    id: 12,
    title: 'AI游戏预告片',
    titleEn: 'AI Game Trailer',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=400&fit=crop',
    type: 'video',
    duration: '1:20',
    views: 22000,
    likes: 1800,
    creator: 'Kevin Wu',
  },
];

export default function FeaturedWorks() {
  const { t, language } = useLanguage();
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {t.featuredWorks.title}
          </h2>
        </motion.div>

        {/* Works Grid - Compact layout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
          {sampleWorks.map((work, index) => (
            <motion.div
              key={work.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              onMouseEnter={() => setHoveredId(work.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-800">
                {/* Cover Image */}
                <img
                  src={work.coverImage}
                  alt={language === 'zh' ? work.title : work.titleEn}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 ${
                  hoveredId === work.id ? 'opacity-100' : 'opacity-60'
                }`} />

                {/* Play Button */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{
                    scale: hoveredId === work.id ? 1 : 0.8,
                    opacity: hoveredId === work.id ? 1 : 0,
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                    <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                  </div>
                </motion.div>

                {/* Top Right Controls */}
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <ShareButton
                    title={language === 'zh' ? work.title : work.titleEn}
                    description={`${work.creator} - IAAI`}
                    imageUrl={work.coverImage}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="px-1.5 py-0.5 bg-black/60 backdrop-blur-sm rounded text-white text-xs">
                    {work.duration}
                  </div>
                </div>

                {/* Bottom Info */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <h3 className="text-white text-xs font-medium line-clamp-1 mb-1">
                    {language === 'zh' ? work.title : work.titleEn}
                  </h3>
                  <div className="flex items-center gap-2 text-white/60 text-xs">
                    <span className="flex items-center gap-0.5">
                      <Eye className="w-3 h-3" />
                      {formatNumber(work.views)}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Heart className="w-3 h-3" />
                      {formatNumber(work.likes)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View More Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-10"
        >
          <Link href="/works">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-8 py-6 rounded-xl text-base font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300 group"
            >
              {t.featuredWorks.viewAll}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
