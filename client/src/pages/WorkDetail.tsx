import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Play, 
  Eye, 
  Heart, 
  Calendar, 
  Clock, 
  User,
  ExternalLink
} from 'lucide-react';
import ShareButton from '@/components/ShareButton';
import { allWorks } from './Works';

const typeLabels: Record<string, string> = {
  video: '视频 / Video',
  animation: '动画 / Animation',
  short_film: '短片 / Short Film',
  commercial: '商业 / Commercial',
  social_media: '社交媒体 / Social Media',
  web3: 'Web3',
};

export default function WorkDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  const work = allWorks.find(w => w.id === Number(id));
  
  // Get related works (same type, excluding current)
  const relatedWorks = allWorks
    .filter(w => w.type === work?.type && w.id !== work?.id)
    .slice(0, 4);

  // Get more works from same creator
  const creatorWorks = allWorks
    .filter(w => w.creatorId === work?.creatorId && w.id !== work?.id)
    .slice(0, 3);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!work) {
    return (
      <div className="min-h-screen bg-[#050510] text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">
            {language === 'zh' ? '作品未找到' : 'Work Not Found'}
          </h1>
          <Button onClick={() => setLocation('/works')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'zh' ? '返回作品库' : 'Back to Gallery'}
          </Button>
        </div>
      </div>
    );
  }

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (language === 'zh') {
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    }
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-[#050510] text-white">
      <Navbar />
      
      {/* Back Button */}
      <div className="pt-24 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/works')}
            className="text-white/60 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'zh' ? '返回作品库' : 'Back to Gallery'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Video/Image Section */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Main Video/Image */}
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-900 mb-6">
                  <img
                    src={work.coverImage}
                    alt={language === 'zh' ? work.title : work.titleEn}
                    className="w-full h-full object-cover"
                  />
                  
                  {!isPlaying && (
                    <div 
                      className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer group"
                      onClick={() => setIsPlaying(true)}
                    >
                      <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 group-hover:bg-white/30 transition-colors">
                        <Play className="w-8 h-8 text-white fill-white ml-1" />
                      </div>
                    </div>
                  )}

                  {/* Duration Badge */}
                  <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg text-white text-sm font-medium">
                    {work.duration}
                  </div>
                </div>

                {/* Title and Actions */}
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                  <div>
                    <Badge variant="secondary" className="mb-3 bg-blue-600/20 text-blue-400 border-blue-600/30">
                      {typeLabels[work.type] || work.type}
                    </Badge>
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                      {language === 'zh' ? work.title : work.titleEn}
                    </h1>
                    <div className="flex items-center gap-4 text-white/60 text-sm">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {formatNumber(work.views)} {language === 'zh' ? '次观看' : 'views'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {formatNumber(work.likes)} {language === 'zh' ? '喜欢' : 'likes'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(work.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <ShareButton
                      title={language === 'zh' ? work.title : work.titleEn}
                      description={language === 'zh' ? work.description : work.descriptionEn}
                      imageUrl={work.coverImage}
                    />
                    <Button className="bg-blue-600 hover:bg-blue-500">
                      <Heart className="w-4 h-4 mr-2" />
                      {language === 'zh' ? '喜欢' : 'Like'}
                    </Button>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-white/5 rounded-xl p-6 mb-8">
                  <h2 className="text-lg font-semibold text-white mb-3">
                    {language === 'zh' ? '作品介绍' : 'Description'}
                  </h2>
                  <p className="text-white/70 leading-relaxed">
                    {language === 'zh' ? work.description : work.descriptionEn}
                  </p>
                </div>

                {/* Related Works */}
                {relatedWorks.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4">
                      {language === 'zh' ? '相关作品' : 'Related Works'}
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {relatedWorks.map((relatedWork) => (
                        <Link key={relatedWork.id} href={`/works/${relatedWork.id}`}>
                          <div className="group cursor-pointer">
                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-800 mb-2">
                              <img
                                src={relatedWork.coverImage}
                                alt={language === 'zh' ? relatedWork.title : relatedWork.titleEn}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                              <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-white text-xs">
                                {relatedWork.duration}
                              </div>
                            </div>
                            <h3 className="text-white text-sm font-medium line-clamp-2 group-hover:text-blue-400 transition-colors">
                              {language === 'zh' ? relatedWork.title : relatedWork.titleEn}
                            </h3>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Sidebar - Creator Info */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {/* Creator Card */}
                <div className="bg-white/5 rounded-xl p-6 mb-6 sticky top-24">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    {language === 'zh' ? '创作者' : 'Creator'}
                  </h2>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg">{work.creator}</h3>
                      <p className="text-white/50 text-sm">
                        {language === 'zh' ? 'IAAI认证创作者' : 'IAAI Certified Creator'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">
                        {allWorks.filter(w => w.creatorId === work.creatorId).length}
                      </p>
                      <p className="text-white/50 text-xs">
                        {language === 'zh' ? '作品数' : 'Works'}
                      </p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">
                        {formatNumber(
                          allWorks
                            .filter(w => w.creatorId === work.creatorId)
                            .reduce((sum, w) => sum + w.likes, 0)
                        )}
                      </p>
                      <p className="text-white/50 text-xs">
                        {language === 'zh' ? '总喜欢' : 'Total Likes'}
                      </p>
                    </div>
                  </div>

                  <Button className="w-full bg-blue-600 hover:bg-blue-500 mb-3">
                    {language === 'zh' ? '关注创作者' : 'Follow Creator'}
                  </Button>
                  
                  <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    {language === 'zh' ? '查看主页' : 'View Profile'}
                  </Button>
                </div>

                {/* Creator's Other Works */}
                {creatorWorks.length > 0 && (
                  <div className="bg-white/5 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">
                      {language === 'zh' ? '该创作者的其他作品' : 'More from this Creator'}
                    </h2>
                    <div className="space-y-4">
                      {creatorWorks.map((creatorWork) => (
                        <Link key={creatorWork.id} href={`/works/${creatorWork.id}`}>
                          <div className="flex gap-3 group cursor-pointer">
                            <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                              <img
                                src={creatorWork.coverImage}
                                alt={language === 'zh' ? creatorWork.title : creatorWork.titleEn}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-white text-sm font-medium line-clamp-2 group-hover:text-blue-400 transition-colors">
                                {language === 'zh' ? creatorWork.title : creatorWork.titleEn}
                              </h3>
                              <p className="text-white/50 text-xs mt-1">
                                {formatNumber(creatorWork.views)} {language === 'zh' ? '次观看' : 'views'}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
