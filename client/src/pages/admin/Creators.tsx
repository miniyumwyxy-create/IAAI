import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus, Pencil, Eye, Search, Filter, Star, MapPin, Award } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const levelOptions = [
  { value: "creator", label: "创作者", color: "bg-gray-500/10 text-gray-500" },
  { value: "professional", label: "专业创作者", color: "bg-blue-500/10 text-blue-500" },
  { value: "expert", label: "专家", color: "bg-purple-500/10 text-purple-500" },
  { value: "professor", label: "教授", color: "bg-orange-500/10 text-orange-500" },
];

export default function AdminCreators() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const { data: creators, isLoading, refetch } = trpc.creators.list.useQuery({});
  const createCreator = trpc.creators.create.useMutation({
    onSuccess: () => {
      toast.success("创作者添加成功");
      setIsAddDialogOpen(false);
      refetch();
      resetForm();
    },
    onError: (error: any) => {
      toast.error("添加失败: " + error.message);
    },
  });

  const [formData, setFormData] = useState({
    name: "",
    nameEn: "",
    avatar: "",
    title: "",
    titleEn: "",
    bio: "",
    bioEn: "",
    level: "creator" as const,
    skills: [] as string[],
    location: "",
    portfolio: "",
    featured: 0,
  });

  const [skillInput, setSkillInput] = useState("");

  const handleSubmit = () => {
    if (!formData.name) {
      toast.error("请填写创作者姓名");
      return;
    }
    createCreator.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      nameEn: "",
      avatar: "",
      title: "",
      titleEn: "",
      bio: "",
      bioEn: "",
      level: "creator",
      skills: [],
      location: "",
      portfolio: "",
      featured: 0,
    });
    setSkillInput("");
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const filteredCreators = creators?.filter((creator: any) => {
    const matchesSearch = creator.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          creator.nameEn?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === "all" || creator.level === filterLevel;
    return matchesSearch && matchesLevel;
  }) || [];

  const getLevelBadge = (level: string) => {
    const option = levelOptions.find(o => o.value === level);
    return (
      <Badge variant="outline" className={option?.color || ""}>
        {option?.label || level}
      </Badge>
    );
  };

  const parseSkills = (skills: string | string[] | null) => {
    if (!skills) return [];
    if (Array.isArray(skills)) return skills;
    try {
      return JSON.parse(skills);
    } catch {
      return skills.split(',').map(s => s.trim());
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">创作者管理</h1>
            <p className="text-muted-foreground">管理平台创作者信息</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                添加创作者
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>添加新创作者</DialogTitle>
                <DialogDescription>填写创作者信息</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">姓名 (中文) *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="创作者姓名"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nameEn">姓名 (英文)</Label>
                    <Input
                      id="nameEn"
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                      placeholder="Creator Name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="avatar">头像URL</Label>
                  <Input
                    id="avatar"
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">职称 (中文)</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="例如: AI视频创作者"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="titleEn">职称 (英文)</Label>
                    <Input
                      id="titleEn"
                      value={formData.titleEn}
                      onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                      placeholder="e.g. AI Video Creator"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="level">等级</Label>
                    <Select
                      value={formData.level}
                      onValueChange={(value: any) => setFormData({ ...formData, level: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择等级" />
                      </SelectTrigger>
                      <SelectContent>
                        {levelOptions.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">地区</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="例如: 北京, 中国"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>技能</Label>
                  <div className="flex gap-2">
                    <Input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="输入技能后按回车添加"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addSkill}>
                      添加
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                        {skill} ×
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">简介 (中文)</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="创作者简介..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bioEn">简介 (英文)</Label>
                  <Textarea
                    id="bioEn"
                    value={formData.bioEn}
                    onChange={(e) => setFormData({ ...formData, bioEn: e.target.value })}
                    placeholder="Creator bio..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio">作品集链接</Label>
                  <Input
                    id="portfolio"
                    value={formData.portfolio}
                    onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured === 1}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked ? 1 : 0 })}
                    className="rounded"
                  />
                  <Label htmlFor="featured">设为精选创作者</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSubmit} disabled={createCreator.isPending}>
                  {createCreator.isPending ? "添加中..." : "添加创作者"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          {levelOptions.map((level) => (
            <Card key={level.value}>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">
                  {creators?.filter((c: any) => c.level === level.value).length || 0}
                </div>
                <p className="text-xs text-muted-foreground">{level.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索创作者..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="筛选等级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部等级</SelectItem>
                  {levelOptions.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Creators Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>创作者列表</CardTitle>
              <CardDescription>
                共 {filteredCreators.length} 位创作者
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">加载中...</div>
              ) : filteredCreators.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暂无创作者数据
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>创作者</TableHead>
                      <TableHead>职称</TableHead>
                      <TableHead>等级</TableHead>
                      <TableHead>技能</TableHead>
                      <TableHead>地区</TableHead>
                      <TableHead>精选</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCreators.map((creator: any) => (
                      <TableRow key={creator.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={creator.avatar} />
                              <AvatarFallback>{creator.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p>{creator.name}</p>
                              {creator.nameEn && (
                                <p className="text-sm text-muted-foreground">{creator.nameEn}</p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{creator.title || '-'}</TableCell>
                        <TableCell>{getLevelBadge(creator.level)}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {parseSkills(creator.skills).slice(0, 2).map((skill: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {parseSkills(creator.skills).length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{parseSkills(creator.skills).length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {creator.location && (
                            <span className="text-sm flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {creator.location}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {creator.featured === 1 && (
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setSelectedCreator(creator);
                                setIsDetailOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => toast.info("编辑功能开发中")}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>创作者详情</DialogTitle>
            </DialogHeader>
            {selectedCreator && (
              <div className="space-y-6 py-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedCreator.avatar} />
                    <AvatarFallback className="text-2xl">{selectedCreator.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{selectedCreator.name}</h3>
                    {selectedCreator.nameEn && (
                      <p className="text-muted-foreground">{selectedCreator.nameEn}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      {getLevelBadge(selectedCreator.level)}
                      {selectedCreator.featured === 1 && (
                        <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500">
                          <Star className="h-3 w-3 mr-1 fill-yellow-500" />
                          精选
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">职称</p>
                    <p className="font-medium">{selectedCreator.title || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">地区</p>
                    <p className="font-medium">{selectedCreator.location || '-'}</p>
                  </div>
                </div>

                {selectedCreator.bio && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">简介</p>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg">{selectedCreator.bio}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm text-muted-foreground mb-2">技能</p>
                  <div className="flex flex-wrap gap-2">
                    {parseSkills(selectedCreator.skills).map((skill: string, index: number) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {selectedCreator.portfolio && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">作品集</p>
                    <a 
                      href={selectedCreator.portfolio} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      {selectedCreator.portfolio}
                    </a>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
                关闭
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
