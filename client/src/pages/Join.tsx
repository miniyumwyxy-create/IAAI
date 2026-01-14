import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Send, CheckCircle, Users, Star, Globe, Zap } from 'lucide-react';

const skillOptions = [
  { key: 'aiVideo', labelZh: 'AI视频制作', labelEn: 'AI Video Production' },
  { key: 'aiAnimation', labelZh: 'AI动画', labelEn: 'AI Animation' },
  { key: 'aiEditing', labelZh: 'AI剪辑', labelEn: 'AI Editing' },
  { key: 'scriptWriting', labelZh: '脚本/分镜', labelEn: 'Script/Storyboard' },
  { key: 'brandContent', labelZh: '品牌内容', labelEn: 'Brand Content' },
  { key: 'socialMedia', labelZh: '社交媒体创意', labelEn: 'Social Media Creative' },
  { key: 'web3', labelZh: 'Web3创意', labelEn: 'Web3 Creative' },
  { key: 'other', labelZh: '其他', labelEn: 'Other' },
];

export default function Join() {
  const { t, language } = useLanguage();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    experience: '',
    portfolio: '',
    socialLinks: '',
    annualEarnings: '',
    motivation: '',
  });

  const submitApplication = trpc.applications.submit.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success(t.join.success);
    },
    onError: (error) => {
      toast.error(error.message || 'Submission failed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.portfolio) {
      toast.error(language === 'zh' ? '请填写必填字段（姓名、邮箱、作品集链接）' : 'Please fill in required fields (name, email, portfolio link)');
      return;
    }
    submitApplication.mutate({
      ...formData,
      skills: selectedSkills,
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#050510] text-white">
        <Navbar />
        <div className="min-h-screen flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center"
            >
              <CheckCircle className="w-10 h-10 text-green-500" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-4">{t.join.success}</h2>
            <Button
              onClick={() => setIsSubmitted(false)}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              {language === 'zh' ? '提交新申请' : 'Submit Another Application'}
            </Button>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050510] text-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-purple-500/20 flex items-center justify-center">
              <Users className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t.join.title}
            </h1>
            <p className="text-white/60 text-lg max-w-2xl mx-auto mb-8">
              {t.join.subtitle}
            </p>

            {/* Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <Zap className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                <h3 className="text-white font-medium mb-1">
                  {language === 'zh' ? '真实赚钱机会' : 'Real Earning Opportunities'}
                </h3>
                <p className="text-white/50 text-sm">
                  {language === 'zh' ? '内部任务分配' : 'Internal task assignments'}
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <Star className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <h3 className="text-white font-medium mb-1">
                  {language === 'zh' ? '国际身份认证' : 'International Certification'}
                </h3>
                <p className="text-white/50 text-sm">
                  {language === 'zh' ? '靠实力不靠付费' : 'Based on merit, not payment'}
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <Globe className="w-6 h-6 text-green-400 mx-auto mb-2" />
                <h3 className="text-white font-medium mb-1">
                  {language === 'zh' ? '全球曝光' : 'Global Exposure'}
                </h3>
                <p className="text-white/50 text-sm">
                  {language === 'zh' ? '国际AI大奖与峰会' : 'International AI awards & summits'}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/10"
          >
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white/80">
                  {t.join.name} <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder={language === 'zh' ? '您的姓名' : 'Your name'}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80">
                  {t.join.email} <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-white/80">
                  {t.join.phone}
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location" className="text-white/80">
                  {t.join.location}
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder={language === 'zh' ? '城市, 国家' : 'City, Country'}
                />
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-3">
              <Label className="text-white/80">{t.join.skills}</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {skillOptions.map((skill) => (
                  <div
                    key={skill.key}
                    onClick={() => toggleSkill(skill.key)}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      selectedSkills.includes(skill.key)
                        ? 'bg-purple-500/20 border-purple-500/50 text-white'
                        : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'
                    }`}
                  >
                    <Checkbox
                      checked={selectedSkills.includes(skill.key)}
                      className="border-white/30 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                    />
                    <span className="text-sm">
                      {language === 'zh' ? skill.labelZh : skill.labelEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience" className="text-white/80">
                {t.join.experience}
              </Label>
              <Textarea
                id="experience"
                value={formData.experience}
                onChange={(e) => handleChange('experience', e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 min-h-[100px]"
                placeholder={language === 'zh' ? '请描述您的创作经验...' : 'Describe your creative experience...'}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="portfolio" className="text-white/80">
                  {t.join.portfolio} <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="portfolio"
                  value={formData.portfolio}
                  onChange={(e) => handleChange('portfolio', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder="https://..."
                  required
                />
                <p className="text-xs text-white/40">
                  {language === 'zh' ? '请提供您的作品集链接，如Behance、Dribbble、个人网站等' : 'Please provide your portfolio link (Behance, Dribbble, personal website, etc.)'}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="socialLinks" className="text-white/80">
                  {t.join.socialLinks}
                </Label>
                <Input
                  id="socialLinks"
                  value={formData.socialLinks}
                  onChange={(e) => handleChange('socialLinks', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder="Instagram, Twitter, etc."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/80">{t.join.annualEarnings}</Label>
              <Select onValueChange={(value) => handleChange('annualEarnings', value)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder={language === 'zh' ? '选择收入范围' : 'Select earnings range'} />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/10">
                  <SelectItem value="under1k">{t.join.earningsOptions.under1k}</SelectItem>
                  <SelectItem value="1k-5k">{t.join.earningsOptions['1k-5k']}</SelectItem>
                  <SelectItem value="5k-10k">{t.join.earningsOptions['5k-10k']}</SelectItem>
                  <SelectItem value="10k-50k">{t.join.earningsOptions['10k-50k']}</SelectItem>
                  <SelectItem value="over50k">{t.join.earningsOptions.over50k}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="motivation" className="text-white/80">
                {t.join.motivation}
              </Label>
              <Textarea
                id="motivation"
                value={formData.motivation}
                onChange={(e) => handleChange('motivation', e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 min-h-[100px]"
                placeholder={language === 'zh' ? '告诉我们您想加入IAAI的原因...' : 'Tell us why you want to join IAAI...'}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitApplication.isPending}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white py-6 rounded-xl text-lg font-medium shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all duration-300"
            >
              {submitApplication.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {language === 'zh' ? '提交中...' : 'Submitting...'}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  {t.join.submit}
                </span>
              )}
            </Button>
          </motion.form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
