import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BuildersTimeline from '@/components/BuildersTimeline';
import { Target, Eye, Heart, Lightbulb, Users, Globe, Award, Rocket } from 'lucide-react';

export default function About() {
  const { t, language } = useLanguage();

  const values = [
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: language === 'zh' ? '创新驱动' : 'Innovation-Driven',
      description: language === 'zh' 
        ? '拥抱AI技术前沿，探索影像创作的无限可能' 
        : 'Embracing cutting-edge AI technology, exploring unlimited possibilities in visual creation',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: language === 'zh' ? '创作者优先' : 'Creator-First',
      description: language === 'zh' 
        ? '为创作者提供真实的赚钱机会和成长平台' 
        : 'Providing real earning opportunities and growth platforms for creators',
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: language === 'zh' ? '全球视野' : 'Global Vision',
      description: language === 'zh' 
        ? '连接全球AI创作者，推动国际化合作' 
        : 'Connecting global AI creators, promoting international collaboration',
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: language === 'zh' ? '品质至上' : 'Quality First',
      description: language === 'zh' 
        ? '坚持高标准，打造精品AI影像内容' 
        : 'Maintaining high standards, creating premium AI visual content',
    },
  ];

  const milestones = [
    {
      year: '2025',
      month: language === 'zh' ? '11月' : 'Nov',
      title: language === 'zh' ? 'IAAI成立' : 'IAAI Founded',
      description: language === 'zh' 
        ? '国际人工智能学院正式成立，开启AI影像创作新纪元' 
        : 'International Academy of Artificial Intelligence officially founded',
    },
    {
      year: '2026',
      month: language === 'zh' ? '1月' : 'Jan',
      title: language === 'zh' ? '核心团队组建' : 'Core Team Formation',
      description: language === 'zh' 
        ? '千人电影项目启动，社交平台与网站负责人加入' 
        : 'Thousand-Person Film Project launched, key team members joined',
    },
    {
      year: '2026',
      month: language === 'zh' ? '1月' : 'Jan',
      title: language === 'zh' ? '平台上线' : 'Platform Launch',
      description: language === 'zh' 
        ? '官方网站正式上线，开始接受创作者入驻申请' 
        : 'Official website launched, accepting creator applications',
    },
    {
      year: '2026',
      month: language === 'zh' ? '待定' : 'TBD',
      title: language === 'zh' ? '首届AI影像大奖' : 'First AI Visual Awards',
      description: language === 'zh' 
        ? '举办首届国际AI影像大奖，表彰优秀AI创作者' 
        : 'Hosting the first International AI Visual Awards',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050510] text-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-16 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <img 
              src="/logo.png" 
              alt="IAAI Logo" 
              className="h-24 w-auto mx-auto mb-6 object-contain"
            />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t.about.title}
            </h1>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              International Academy of Artificial Intelligence
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 backdrop-blur-sm rounded-2xl p-8 border border-blue-500/20"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">{t.about.mission}</h2>
              <p className="text-white/70 leading-relaxed">
                {t.about.missionText}
              </p>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                <Eye className="w-6 h-6 text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">{t.about.vision}</h2>
              <p className="text-white/70 leading-relaxed">
                {t.about.visionText}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-900/5 to-transparent" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-500/20 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-pink-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">{t.about.values}</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-4 text-blue-400">
                  {value.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{value.title}</h3>
                <p className="text-white/60 text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="w-12 h-12 mx-auto rounded-xl bg-green-500/20 flex items-center justify-center mb-4">
              <Rocket className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              {language === 'zh' ? '发展历程' : 'Our Journey'}
            </h2>
          </motion.div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-blue-500" />

            {milestones.map((milestone, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative flex items-center mb-8 ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Timeline Node */}
                <div className="absolute left-4 md:left-1/2 w-4 h-4 -ml-2 rounded-full bg-blue-500 border-4 border-[#050510] z-10" />

                {/* Content */}
                <div className={`ml-12 md:ml-0 md:w-1/2 ${
                  index % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'
                }`}>
                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                    <div className="flex items-center gap-2 mb-2 text-blue-400 text-sm font-medium">
                      <span>{milestone.year}</span>
                      <span>·</span>
                      <span>{milestone.month}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{milestone.title}</h3>
                    <p className="text-white/60 text-sm">{milestone.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Builders Timeline */}
      <BuildersTimeline />

      {/* Latin Motto Section */}
      <section className="py-16 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/5 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 italic">
              "Ventus Intelligentiae"
            </h2>
            <p className="text-white/60 text-lg">
              {language === 'zh' ? '智慧之风 — 我们的拉丁语院训' : 'The Wind of Intelligence — Our Latin Motto'}
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
