import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Settings, Globe, Image, Type, Palette, Save, Upload, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

// 默认设置值
const defaultSettings = {
  site_title: "IAAI 国际人工智能学院",
  site_title_en: "International Academy of Artificial Intelligence",
  site_subtitle: "全球AI创作者生态",
  site_subtitle_en: "Global AI Creator Ecosystem",
  site_description: "构建自由、平等、透明、无门槛的国际舞台，为全球优秀创作者提供展示平台",
  site_description_en: "Building a free, equal, transparent, and barrier-free international stage for outstanding creators worldwide",
  logo_url: "/logo.png",
  favicon_url: "/logo.png",
  primary_color: "#3b82f6",
  secondary_color: "#8b5cf6",
  contact_email: "contact@iaai.academy",
  contact_phone: "",
  social_twitter: "",
  social_linkedin: "",
  social_youtube: "",
  footer_text: "© 2025 IAAI International Academy of Artificial Intelligence. All rights reserved.",
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const { data: savedSettings, isLoading, refetch } = trpc.settings.list.useQuery();
  
  const upsertSetting = trpc.settings.upsert.useMutation({
    onSuccess: () => {
      // Don't show toast for individual saves
    },
    onError: (error) => {
      toast.error("保存失败: " + error.message);
    },
  });

  // 加载已保存的设置
  useEffect(() => {
    if (savedSettings && savedSettings.length > 0) {
      const loadedSettings = { ...defaultSettings };
      savedSettings.forEach((setting: any) => {
        if (setting.key in loadedSettings) {
          (loadedSettings as any)[setting.key] = setting.value;
        }
      });
      setSettings(loadedSettings);
    }
  }, [savedSettings]);

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      const promises = Object.entries(settings).map(([key, value]) => {
        const type = key.includes('url') || key.includes('logo') || key.includes('favicon') 
          ? 'image' 
          : key.includes('color') 
            ? 'text' 
            : 'text';
        return upsertSetting.mutateAsync({ key, value, type });
      });
      
      await Promise.all(promises);
      toast.success("所有设置已保存");
      refetch();
    } catch (error) {
      toast.error("保存失败，请重试");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    toast.info("已重置为默认值，请点击保存以应用");
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Settings className="h-6 w-6" />
              网站设置
            </h1>
            <p className="text-muted-foreground">管理网站的基本信息和外观设置</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="mr-2 h-4 w-4" />
              重置默认
            </Button>
            <Button onClick={handleSaveAll} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "保存中..." : "保存所有设置"}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">加载中...</div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                基本信息
              </TabsTrigger>
              <TabsTrigger value="branding" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                品牌形象
              </TabsTrigger>
              <TabsTrigger value="appearance" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                外观设置
              </TabsTrigger>
              <TabsTrigger value="contact" className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                联系方式
              </TabsTrigger>
            </TabsList>

            {/* 基本信息 */}
            <TabsContent value="general">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>网站基本信息</CardTitle>
                    <CardDescription>设置网站的标题、副标题和描述</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="site_title">网站标题 (中文)</Label>
                        <Input
                          id="site_title"
                          value={settings.site_title}
                          onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                          placeholder="网站标题"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="site_title_en">网站标题 (英文)</Label>
                        <Input
                          id="site_title_en"
                          value={settings.site_title_en}
                          onChange={(e) => setSettings({ ...settings, site_title_en: e.target.value })}
                          placeholder="Site Title"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="site_subtitle">副标题 (中文)</Label>
                        <Input
                          id="site_subtitle"
                          value={settings.site_subtitle}
                          onChange={(e) => setSettings({ ...settings, site_subtitle: e.target.value })}
                          placeholder="副标题"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="site_subtitle_en">副标题 (英文)</Label>
                        <Input
                          id="site_subtitle_en"
                          value={settings.site_subtitle_en}
                          onChange={(e) => setSettings({ ...settings, site_subtitle_en: e.target.value })}
                          placeholder="Subtitle"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="site_description">网站描述 (中文)</Label>
                      <Textarea
                        id="site_description"
                        value={settings.site_description}
                        onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
                        placeholder="网站描述..."
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="site_description_en">网站描述 (英文)</Label>
                      <Textarea
                        id="site_description_en"
                        value={settings.site_description_en}
                        onChange={(e) => setSettings({ ...settings, site_description_en: e.target.value })}
                        placeholder="Site description..."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* 品牌形象 */}
            <TabsContent value="branding">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>品牌形象</CardTitle>
                    <CardDescription>设置网站的Logo和图标</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="logo_url">Logo URL</Label>
                          <Input
                            id="logo_url"
                            value={settings.logo_url}
                            onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                            placeholder="https://... 或 /logo.png"
                          />
                        </div>
                        {settings.logo_url && (
                          <div className="p-4 border rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground mb-2">Logo 预览:</p>
                            <img 
                              src={settings.logo_url} 
                              alt="Logo预览" 
                              className="max-h-20 object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/logo.png';
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="favicon_url">Favicon URL</Label>
                          <Input
                            id="favicon_url"
                            value={settings.favicon_url}
                            onChange={(e) => setSettings({ ...settings, favicon_url: e.target.value })}
                            placeholder="https://... 或 /favicon.ico"
                          />
                        </div>
                        {settings.favicon_url && (
                          <div className="p-4 border rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground mb-2">Favicon 预览:</p>
                            <img 
                              src={settings.favicon_url} 
                              alt="Favicon预览" 
                              className="w-8 h-8 object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/logo.png';
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <p className="text-sm text-blue-400">
                        <strong>提示：</strong>您可以上传图片到图床服务（如 Imgur、Cloudinary 等），然后将图片URL粘贴到这里。
                        或者使用相对路径引用项目中的图片文件。
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* 外观设置 */}
            <TabsContent value="appearance">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>外观设置</CardTitle>
                    <CardDescription>自定义网站的颜色和样式</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="primary_color">主色调</Label>
                        <div className="flex gap-2">
                          <Input
                            id="primary_color"
                            type="color"
                            value={settings.primary_color}
                            onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                            className="w-16 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={settings.primary_color}
                            onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                            placeholder="#3b82f6"
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="secondary_color">次要色调</Label>
                        <div className="flex gap-2">
                          <Input
                            id="secondary_color"
                            type="color"
                            value={settings.secondary_color}
                            onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                            className="w-16 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={settings.secondary_color}
                            onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                            placeholder="#8b5cf6"
                            className="flex-1"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="footer_text">页脚文本</Label>
                      <Input
                        id="footer_text"
                        value={settings.footer_text}
                        onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
                        placeholder="© 2025 Your Company. All rights reserved."
                      />
                    </div>
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground mb-3">颜色预览:</p>
                      <div className="flex gap-4">
                        <div 
                          className="w-24 h-12 rounded-lg flex items-center justify-center text-white text-sm font-medium"
                          style={{ backgroundColor: settings.primary_color }}
                        >
                          主色调
                        </div>
                        <div 
                          className="w-24 h-12 rounded-lg flex items-center justify-center text-white text-sm font-medium"
                          style={{ backgroundColor: settings.secondary_color }}
                        >
                          次要色
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* 联系方式 */}
            <TabsContent value="contact">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>联系方式</CardTitle>
                    <CardDescription>设置网站的联系信息和社交媒体链接</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="contact_email">联系邮箱</Label>
                        <Input
                          id="contact_email"
                          type="email"
                          value={settings.contact_email}
                          onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                          placeholder="contact@example.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact_phone">联系电话</Label>
                        <Input
                          id="contact_phone"
                          value={settings.contact_phone}
                          onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                          placeholder="+1 234 567 8900"
                        />
                      </div>
                    </div>
                    <div className="border-t pt-6">
                      <h4 className="text-sm font-medium mb-4">社交媒体链接</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="social_twitter">Twitter / X</Label>
                          <Input
                            id="social_twitter"
                            value={settings.social_twitter}
                            onChange={(e) => setSettings({ ...settings, social_twitter: e.target.value })}
                            placeholder="https://twitter.com/..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="social_linkedin">LinkedIn</Label>
                          <Input
                            id="social_linkedin"
                            value={settings.social_linkedin}
                            onChange={(e) => setSettings({ ...settings, social_linkedin: e.target.value })}
                            placeholder="https://linkedin.com/..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="social_youtube">YouTube</Label>
                          <Input
                            id="social_youtube"
                            value={settings.social_youtube}
                            onChange={(e) => setSettings({ ...settings, social_youtube: e.target.value })}
                            placeholder="https://youtube.com/..."
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AdminLayout>
  );
}
