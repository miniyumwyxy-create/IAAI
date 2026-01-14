import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Send, CheckCircle, Briefcase, Clock, DollarSign, FileText } from 'lucide-react';

export default function Client() {
  const { t, language } = useLanguage();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    whatsapp: '',
    projectType: '',
    budget: '',
    timeline: '',
    description: '',
    referenceLinks: '',
  });

  const submitLead = trpc.leads.submit.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success(t.client.success);
    },
    onError: (error) => {
      toast.error(error.message || 'Submission failed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contactName || !formData.email) {
      toast.error(language === 'zh' ? '请填写必填字段' : 'Please fill in required fields');
      return;
    }
    submitLead.mutate({
      ...formData,
      source: 'website',
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
            <h2 className="text-2xl font-bold text-white mb-4">{t.client.success}</h2>
            <Button
              onClick={() => setIsSubmitted(false)}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              {language === 'zh' ? '提交新需求' : 'Submit Another Request'}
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
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-blue-500/20 flex items-center justify-center">
              <Briefcase className="w-8 h-8 text-blue-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t.client.title}
            </h1>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              {t.client.subtitle}
            </p>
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
            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-white/80">
                  {t.client.companyName}
                </Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder={language === 'zh' ? '您的公司名称' : 'Your company name'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName" className="text-white/80">
                  {t.client.contactName} <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="contactName"
                  value={formData.contactName}
                  onChange={(e) => handleChange('contactName', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder={language === 'zh' ? '您的姓名' : 'Your name'}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80">
                  {t.client.email} <span className="text-red-400">*</span>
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
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-white/80">
                  {t.client.phone}
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp" className="text-white/80">
                {t.client.whatsapp}
              </Label>
              <Input
                id="whatsapp"
                value={formData.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                placeholder="+1 (555) 000-0000"
              />
            </div>

            {/* Project Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-white/80 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {t.client.projectType}
                </Label>
                <Select onValueChange={(value) => handleChange('projectType', value)}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder={language === 'zh' ? '选择类型' : 'Select type'} />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="video">{t.client.projectTypes.video}</SelectItem>
                    <SelectItem value="animation">{t.client.projectTypes.animation}</SelectItem>
                    <SelectItem value="shortFilm">{t.client.projectTypes.shortFilm}</SelectItem>
                    <SelectItem value="socialMedia">{t.client.projectTypes.socialMedia}</SelectItem>
                    <SelectItem value="commercial">{t.client.projectTypes.commercial}</SelectItem>
                    <SelectItem value="other">{t.client.projectTypes.other}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-white/80 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  {t.client.budget}
                </Label>
                <Select onValueChange={(value) => handleChange('budget', value)}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder={language === 'zh' ? '选择预算' : 'Select budget'} />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="under5k">{t.client.budgets.under5k}</SelectItem>
                    <SelectItem value="5k-10k">{t.client.budgets['5k-10k']}</SelectItem>
                    <SelectItem value="10k-50k">{t.client.budgets['10k-50k']}</SelectItem>
                    <SelectItem value="50k-100k">{t.client.budgets['50k-100k']}</SelectItem>
                    <SelectItem value="over100k">{t.client.budgets.over100k}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-white/80 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {t.client.timeline}
                </Label>
                <Select onValueChange={(value) => handleChange('timeline', value)}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder={language === 'zh' ? '选择时间' : 'Select timeline'} />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="urgent">{t.client.timelines.urgent}</SelectItem>
                    <SelectItem value="2weeks">{t.client.timelines['2weeks']}</SelectItem>
                    <SelectItem value="1month">{t.client.timelines['1month']}</SelectItem>
                    <SelectItem value="2months">{t.client.timelines['2months']}</SelectItem>
                    <SelectItem value="flexible">{t.client.timelines.flexible}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-white/80">
                {t.client.description}
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 min-h-[120px]"
                placeholder={language === 'zh' ? '请详细描述您的项目需求...' : 'Please describe your project requirements in detail...'}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="referenceLinks" className="text-white/80">
                {t.client.referenceLinks}
              </Label>
              <Textarea
                id="referenceLinks"
                value={formData.referenceLinks}
                onChange={(e) => handleChange('referenceLinks', e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                placeholder={language === 'zh' ? '参考作品链接（每行一个）' : 'Reference links (one per line)'}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitLead.isPending}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white py-6 rounded-xl text-lg font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300"
            >
              {submitLead.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {language === 'zh' ? '提交中...' : 'Submitting...'}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  {t.client.submit}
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
