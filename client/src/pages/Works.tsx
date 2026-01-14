import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Play, Eye, Heart, Filter, ArrowUpDown, Clock, TrendingUp } from 'lucide-react';
import ShareButton from '@/components/ShareButton';

// Extended sample works data with dates
export const allWorks = [
  {
    id: 1,
    title: 'AI科幻短片：星际穿越',
    titleEn: 'AI Sci-Fi: Interstellar Journey',
    description: '一部探索宇宙奥秘的AI生成科幻短片，展现人类对未知世界的向往。这部作品融合了最先进的AI视觉技术，通过震撼的视觉效果和深邃的叙事，带领观众踏上一段穿越时空的旅程。',
    descriptionEn: 'An AI-generated sci-fi short film exploring the mysteries of the universe. This work combines cutting-edge AI visual technology with stunning visual effects and profound storytelling.',
    coverImage: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=800&h=600&fit=crop',
    type: 'short_film',
    duration: '3:45',
    views: 12500,
    likes: 890,
    creator: 'Alex Chen',
    creatorId: 1,
    createdAt: '2025-12-15',
  },
  {
    id: 2,
    title: '品牌宣传片：未来科技',
    titleEn: 'Brand Film: Future Tech',
    description: '为科技公司打造的品牌宣传片，展现创新与未来感。通过AI生成的视觉元素，完美诠释了科技与艺术的融合。',
    descriptionEn: 'A brand film for a tech company showcasing innovation and futurism. AI-generated visual elements perfectly interpret the fusion of technology and art.',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=600&fit=crop',
    type: 'commercial',
    duration: '1:30',
    views: 8900,
    likes: 567,
    creator: 'Sarah Liu',
    creatorId: 2,
    createdAt: '2025-12-20',
  },
  {
    id: 3,
    title: 'AI动画：梦境花园',
    titleEn: 'AI Animation: Dream Garden',
    description: '一个充满奇幻色彩的AI动画作品，带你进入梦幻般的花园世界。每一帧都是AI与人类想象力的完美结合。',
    descriptionEn: 'A fantastical AI animation that takes you into a dreamlike garden world. Every frame is a perfect combination of AI and human imagination.',
    coverImage: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=600&fit=crop',
    type: 'animation',
    duration: '2:15',
    views: 15600,
    likes: 1200,
    creator: 'Mike Wang',
    creatorId: 3,
    createdAt: '2025-11-28',
  },
  {
    id: 4,
    title: '社交媒体创意：城市节奏',
    titleEn: 'Social Media: Urban Rhythm',
    description: '为社交媒体平台创作的城市生活节奏短视频，捕捉都市的脉搏与活力。',
    descriptionEn: 'A short video about urban life rhythm created for social media, capturing the pulse and vitality of the city.',
    coverImage: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop',
    type: 'social_media',
    duration: '0:45',
    views: 25000,
    likes: 2100,
    creator: 'Emma Zhang',
    creatorId: 4,
    createdAt: '2026-01-05',
  },
  {
    id: 5,
    title: 'AI视觉艺术：抽象宇宙',
    titleEn: 'AI Visual Art: Abstract Universe',
    description: '抽象艺术与宇宙元素的完美结合，展现AI创作的无限可能。',
    descriptionEn: 'A perfect blend of abstract art and cosmic elements, showcasing the infinite possibilities of AI creation.',
    coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&h=600&fit=crop',
    type: 'video',
    duration: '4:20',
    views: 9800,
    likes: 780,
    creator: 'David Kim',
    creatorId: 5,
    createdAt: '2025-12-01',
  },
  {
    id: 6,
    title: '产品展示：智能设备',
    titleEn: 'Product Showcase: Smart Device',
    description: '高端智能设备的产品展示视频，突出产品特性与设计美学。',
    descriptionEn: 'Product showcase video for premium smart devices, highlighting product features and design aesthetics.',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&h=600&fit=crop',
    type: 'commercial',
    duration: '1:00',
    views: 7500,
    likes: 450,
    creator: 'Lisa Park',
    creatorId: 6,
    createdAt: '2025-12-10',
  },
  {
    id: 7,
    title: 'AI纪录片：自然之声',
    titleEn: 'AI Documentary: Voice of Nature',
    description: '用AI技术捕捉自然界的声音与画面，展现地球之美。',
    descriptionEn: 'Capturing the sounds and visuals of nature with AI technology, showcasing the beauty of Earth.',
    coverImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop',
    type: 'short_film',
    duration: '5:30',
    views: 11200,
    likes: 920,
    creator: 'Tom Wilson',
    creatorId: 7,
    createdAt: '2025-11-15',
  },
  {
    id: 8,
    title: 'Web3创意：数字艺术',
    titleEn: 'Web3 Creative: Digital Art',
    description: '结合Web3概念的数字艺术作品，探索虚拟与现实的边界。',
    descriptionEn: 'Digital art combining Web3 concepts, exploring the boundary between virtual and reality.',
    coverImage: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&h=600&fit=crop',
    type: 'web3',
    duration: '2:00',
    views: 6300,
    likes: 540,
    creator: 'Nina Chen',
    creatorId: 8,
    createdAt: '2025-12-25',
  },
  {
    id: 9,
    title: 'AI音乐视频：电子梦境',
    titleEn: 'AI Music Video: Electronic Dreams',
    description: '电子音乐与AI视觉的完美融合，带来沉浸式视听体验。',
    descriptionEn: 'Perfect fusion of electronic music and AI visuals, bringing an immersive audiovisual experience.',
    coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=600&fit=crop',
    type: 'video',
    duration: '3:15',
    views: 18900,
    likes: 1560,
    creator: 'Jack Ma',
    creatorId: 9,
    createdAt: '2026-01-08',
  },
  {
    id: 10,
    title: 'AI时尚短片：未来穿搭',
    titleEn: 'AI Fashion: Future Style',
    description: '展示未来时尚趋势的AI生成短片，引领潮流风向。',
    descriptionEn: 'AI-generated short film showcasing future fashion trends, leading the fashion direction.',
    coverImage: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800&h=600&fit=crop',
    type: 'commercial',
    duration: '1:45',
    views: 14200,
    likes: 1100,
    creator: 'Sophie Lee',
    creatorId: 10,
    createdAt: '2026-01-02',
  },
  {
    id: 11,
    title: 'AI建筑可视化',
    titleEn: 'AI Architecture Visualization',
    description: '用AI技术呈现建筑设计的可视化效果，展现空间之美。',
    descriptionEn: 'Architectural visualization using AI technology, showcasing the beauty of space.',
    coverImage: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&h=600&fit=crop',
    type: 'animation',
    duration: '2:30',
    views: 8700,
    likes: 670,
    creator: 'Ryan Zhou',
    creatorId: 11,
    createdAt: '2025-11-20',
  },
  {
    id: 12,
    title: 'AI游戏预告片',
    titleEn: 'AI Game Trailer',
    description: '为游戏项目制作的AI生成预告片，展现游戏世界观。',
    descriptionEn: 'AI-generated trailer for a game project, showcasing the game world.',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=600&fit=crop',
    type: 'video',
    duration: '1:20',
    views: 22000,
    likes: 1800,
    creator: 'Kevin Wu',
    creatorId: 12,
    createdAt: '2026-01-10',
  },
  {
    id: 13,
    title: 'AI艺术：光影交织',
    titleEn: 'AI Art: Light and Shadow',
    description: '探索光与影的艺术表达，AI创作的视觉盛宴。',
    descriptionEn: 'Exploring the artistic expression of light and shadow, a visual feast created by AI.',
    coverImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop',
    type: 'video',
    duration: '2:45',
    views: 9500,
    likes: 720,
    creator: 'Amy Lin',
    creatorId: 13,
    createdAt: '2025-12-05',
  },
  {
    id: 14,
    title: '品牌故事：创业之路',
    titleEn: 'Brand Story: Startup Journey',
    description: '讲述创业公司成长故事的品牌宣传片。',
    descriptionEn: 'Brand film telling the growth story of a startup.',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop',
    type: 'commercial',
    duration: '2:00',
    views: 6800,
    likes: 520,
    creator: 'Peter Zhang',
    creatorId: 14,
    createdAt: '2025-11-25',
  },
  {
    id: 15,
    title: 'AI动画：海底世界',
    titleEn: 'AI Animation: Underwater World',
    description: '深入海底的奇幻动画之旅，探索未知的海洋生物。',
    descriptionEn: 'A fantastical animated journey into the depths of the ocean.',
    coverImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
    type: 'animation',
    duration: '3:00',
    views: 13400,
    likes: 980,
    creator: 'Ocean Studio',
    creatorId: 15,
    createdAt: '2025-12-18',
  },
  {
    id: 16,
    title: 'TikTok创意：美食之旅',
    titleEn: 'TikTok Creative: Food Journey',
    description: '为TikTok平台创作的美食探索短视频。',
    descriptionEn: 'Food exploration short video created for TikTok.',
    coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop',
    type: 'social_media',
    duration: '0:30',
    views: 35000,
    likes: 3200,
    creator: 'Food Creator',
    creatorId: 16,
    createdAt: '2026-01-12',
  },
];

const typeFilters = [
  { key: 'all', labelZh: '全部', labelEn: 'All' },
  { key: 'video', labelZh: '视频', labelEn: 'Video' },
  { key: 'animation', labelZh: '动画', labelEn: 'Animation' },
  { key: 'short_film', labelZh: '短片', labelEn: 'Short Film' },
  { key: 'commercial', labelZh: '商业', labelEn: 'Commercial' },
  { key: 'social_media', labelZh: '社交媒体', labelEn: 'Social Media' },
  { key: 'web3', labelZh: 'Web3', labelEn: 'Web3' },
];

const sortOptions = [
  { key: 'newest', labelZh: '最新发布', labelEn: 'Newest', icon: Clock },
  { key: 'oldest', labelZh: '最早发布', labelEn: 'Oldest', icon: Clock },
  { key: 'popular', labelZh: '最受欢迎', labelEn: 'Most Popular', icon: TrendingUp },
  { key: 'views', labelZh: '观看最多', labelEn: 'Most Views', icon: Eye },
];

export default function Works() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const filteredAndSortedWorks = useMemo(() => {
    let works = allWorks.filter(work => {
      const matchesType = selectedType === 'all' || work.type === selectedType;
      const matchesSearch = searchQuery === '' || 
        work.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        work.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        work.creator.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });

    // Sort works
    switch (sortBy) {
      case 'newest':
        works = [...works].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        works = [...works].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'popular':
        works = [...works].sort((a, b) => b.likes - a.likes);
        break;
      case 'views':
        works = [...works].sort((a, b) => b.views - a.views);
        break;
    }

    return works;
  }, [searchQuery, selectedType, sortBy]);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-[#050510] text-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t.gallery.title}
            </h1>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              {t.gallery.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="py-6 sticky top-16 md:top-20 z-30 bg-[#050510]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
              <Input
                type="text"
                placeholder={t.gallery.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-blue-500/50"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-white/60" />
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px] bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    {sortOptions.map((option) => (
                      <SelectItem key={option.key} value={option.key} className="text-white hover:bg-white/10">
                        {language === 'zh' ? option.labelZh : option.labelEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Mobile Filter Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden border-white/20 text-white"
              >
                <Filter className="w-4 h-4 mr-2" />
                {t.gallery.filter}
              </Button>
            </div>

            {/* Type Filters - Desktop */}
            <div className="hidden md:flex gap-2 flex-wrap justify-center">
              {typeFilters.map((filter) => (
                <Button
                  key={filter.key}
                  variant={selectedType === filter.key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedType(filter.key)}
                  className={selectedType === filter.key 
                    ? "bg-blue-600 hover:bg-blue-500 text-white" 
                    : "text-white/60 hover:text-white hover:bg-white/10"
                  }
                >
                  {language === 'zh' ? filter.labelZh : filter.labelEn}
                </Button>
              ))}
            </div>
          </div>

          {/* Mobile Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden mt-4 flex gap-2 flex-wrap"
              >
                {typeFilters.map((filter) => (
                  <Button
                    key={filter.key}
                    variant={selectedType === filter.key ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      setSelectedType(filter.key);
                      setShowFilters(false);
                    }}
                    className={selectedType === filter.key 
                      ? "bg-blue-600 hover:bg-blue-500 text-white" 
                      : "text-white/60 hover:text-white hover:bg-white/10"
                    }
                  >
                    {language === 'zh' ? filter.labelZh : filter.labelEn}
                  </Button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Results Count */}
      <section className="py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-white/50 text-sm">
            {language === 'zh' 
              ? `共 ${filteredAndSortedWorks.length} 个作品`
              : `${filteredAndSortedWorks.length} works found`
            }
          </p>
        </div>
      </section>

      {/* Works Grid */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredAndSortedWorks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/60 text-lg">{t.gallery.noResults}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredAndSortedWorks.map((work, index) => (
                <motion.div
                  key={work.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.03 }}
                  className="group"
                >
                  <Link href={`/works/${work.id}`}>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-800 cursor-pointer">
                      <img
                        src={work.coverImage}
                        alt={language === 'zh' ? work.title : work.titleEn}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileHover={{ scale: 1, opacity: 1 }}
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                          <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        </div>
                      </motion.div>

                      <div className="absolute top-2 right-2 flex items-center gap-1">
                        <ShareButton
                          title={language === 'zh' ? work.title : work.titleEn}
                          description={language === 'zh' ? work.description : work.descriptionEn}
                          imageUrl={work.coverImage}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-white text-xs">
                          {work.duration}
                        </div>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">
                          {language === 'zh' ? work.title : work.titleEn}
                        </h3>
                        <p className="text-white/50 text-xs mb-2">{work.creator}</p>
                        <div className="flex items-center gap-3 text-white/60 text-xs">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {formatNumber(work.views)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {formatNumber(work.likes)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
