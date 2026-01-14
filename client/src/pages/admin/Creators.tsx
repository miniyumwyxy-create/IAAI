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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus, Pencil, Eye, Search, MoreHorizontal, Star, MapPin, Award, CheckCircle, XCircle, Clock, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const levelOptions = [
  { value: "creator", label: "创作者", color: "bg-gray-500/10 text-gray-400 border-gray-500/30" },
  { value: "professional", label: "专业创作者", color: "bg-blue-500/10 text-blue-400 border-blue-500/30" },
  { value: "expert", label: "专家", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
  { value: "professor", label: "教授", color: "bg-orange-500/10 text-orange-400 border-orange-500/30" },
];

const statusOptions = [
  { value: "active", label: "已激活", color: "bg-green-500/10 text-green-400 border-green-500/30", icon: CheckCircle },
  { value: "inactive", label: "已停用", color: "bg-red-500/10 text-red-400 border-red-500/30", icon: XCircle },
  { value: "pending", label: "待审核", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30", icon: Clock },
];

export default function AdminCreators() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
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

  const updateCreator = trpc.creators.update.useMutation({
    onSuccess: () => {
      toast.success("创作者更新成功");
      setIsEditDialogOpen(false);
      setSelectedCreator(null);
      refetch();
    },
    onError: (error: any) => {
      toast.error("更新失败: " + error.message);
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

  const handleUpdate = () => {
    if (!selectedCreator) return;
    updateCreator.mutate({
      id: selectedCreator.id,
      ...formData,
    });
  };

  const handleStatusChange = (creatorId: number, newStatus: string) => {
    updateCreator.mutate({
      id: creatorId,
      status: newStatus as "active" | "inactive" | "pending",
    });
  };

  const handleLevelChange = (creatorId: number, newLevel: string) => {
    updateCreator.mutate({
      id: creatorId,
      level: newLevel as "creator" | "professional" | "expert" | "professor",
    });
  };

  const openEditDialog = (creator: any) => {
    setSelectedCreator(creator);
    const skills = parseSkills(creator.skills);
    setFormData({
      name: creator.name || "",
      nameEn: creator.nameEn || "",
      avatar: creator.avatar || "",
      title: creator.title || "",
      titleEn: creator.titleEn || "",
      bio: creator.bio || "",
      bioEn: creator.bioEn || "",
      level: creator.level || "creator",
      skills: skills,
      location: creator.location || "",
      portfolio: creator.portfolio || "",
      featured: creator.featured || 0,
    });
    setIsEditDialogOpen(true);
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
    const matchesStatus = filterStatus === "all" || creator.status === filterStatus;
    return matchesSearch && matchesLevel && matchesStatus;
  }) || [];

  const getLevelBadge = (level: string) => {
    const option = levelOptions.find(o => o.value === level);
    return (
      <Badge variant="outline" className={option?.color || ""}>
        {option?.label || level}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const option = statusOptions.find(o => o.value === status) || statusOptions[0];
    const Icon = option.icon;
    return (
      <Badge variant="outline" className={option.color}>
        <Icon className="w-3 h-3 mr-1" />
        {option.label}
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

  // Stats
  const totalCreators = creators?.length || 0;
  const activeCreators = creators?.filter((c: any) => c.status === 'active').length || 0;
  const pendingCreators = creators?.filter((c: any) => c.status === 'pending').length || 0;
  const expertCreators = creators?.filter((c: any) => c.level === 'expert' || c.level === 'professor').length || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">创作者管理</h1>
            <p className="text-muted-foreground">管理平台创作者信息和审核状态</p>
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
              <CreatorForm 
                formData={formData}
                setFormData={setFormData}
                skillInput={skillInput}
                setSkillInput={setSkillInput}
                addSkill={addSkill}
                removeSkill={removeSkill}
              />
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">总创作者</p>
                  <p className="text-3xl font-bold text-blue-400">{totalCreators}</p>
                </div>
                <User className="h-8 w-8 text-blue-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">已激活</p>
                  <p className="text-3xl font-bold text-green-400">{activeCreators}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">待审核</p>
                  <p className="text-3xl font-bold text-yellow-400">{pendingCreators}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">专家/教授</p>
                  <p className="text-3xl font-bold text-purple-400">{expertCreators}</p>
                </div>
                <Award className="h-8 w-8 text-purple-400/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索创作者..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="等级筛选" />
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
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="状态筛选" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {statusOptions.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Creators Table */}
        <Card>
          <CardHeader>
            <CardTitle>创作者列表</CardTitle>
            <CardDescription>共 {filteredCreators.length} 位创作者</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">加载中...</div>
            ) : filteredCreators.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无创作者数据</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>创作者</TableHead>
                    <TableHead>等级</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>技能</TableHead>
                    <TableHead>地区</TableHead>
                    <TableHead>加入时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCreators.map((creator: any) => (
                    <TableRow key={creator.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={creator.avatar} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                              {creator.name?.charAt(0) || 'C'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {creator.name}
                              {creator.featured === 1 && (
                                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {creator.title || creator.nameEn || '-'}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getLevelBadge(creator.level)}</TableCell>
                      <TableCell>{getStatusBadge(creator.status || 'active')}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {parseSkills(creator.skills).slice(0, 3).map((skill: string, idx: number) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {parseSkills(creator.skills).length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{parseSkills(creator.skills).length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {creator.location ? (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {creator.location}
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {creator.createdAt ? new Date(creator.createdAt).toLocaleDateString('zh-CN') : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>操作</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openEditDialog(creator)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              编辑信息
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              setSelectedCreator(creator);
                              setIsDetailOpen(true);
                            }}>
                              <Eye className="mr-2 h-4 w-4" />
                              查看详情
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>更改状态</DropdownMenuLabel>
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(creator.id, 'active')}
                              disabled={creator.status === 'active'}
                            >
                              <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                              激活
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(creator.id, 'inactive')}
                              disabled={creator.status === 'inactive'}
                            >
                              <XCircle className="mr-2 h-4 w-4 text-red-500" />
                              停用
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>更改等级</DropdownMenuLabel>
                            {levelOptions.map((level) => (
                              <DropdownMenuItem 
                                key={level.value}
                                onClick={() => handleLevelChange(creator.id, level.value)}
                                disabled={creator.level === level.value}
                              >
                                <Award className="mr-2 h-4 w-4" />
                                {level.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setSelectedCreator(null);
            resetForm();
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>编辑创作者</DialogTitle>
              <DialogDescription>修改创作者信息</DialogDescription>
            </DialogHeader>
            <CreatorForm 
              formData={formData}
              setFormData={setFormData}
              skillInput={skillInput}
              setSkillInput={setSkillInput}
              addSkill={addSkill}
              removeSkill={removeSkill}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleUpdate} disabled={updateCreator.isPending}>
                {updateCreator.isPending ? "保存中..." : "保存更改"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>创作者详情</DialogTitle>
            </DialogHeader>
            {selectedCreator && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedCreator.avatar} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl">
                      {selectedCreator.name?.charAt(0) || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      {selectedCreator.name}
                      {selectedCreator.featured === 1 && (
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      )}
                    </h3>
                    <p className="text-muted-foreground">{selectedCreator.nameEn}</p>
                    <p className="text-sm">{selectedCreator.title}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">等级</Label>
                    <div className="mt-1">{getLevelBadge(selectedCreator.level)}</div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">状态</Label>
                    <div className="mt-1">{getStatusBadge(selectedCreator.status || 'active')}</div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">地区</Label>
                    <p className="mt-1">{selectedCreator.location || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">作品集</Label>
                    <p className="mt-1">
                      {selectedCreator.portfolio ? (
                        <a href={selectedCreator.portfolio} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                          查看作品集
                        </a>
                      ) : '-'}
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground">技能</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {parseSkills(selectedCreator.skills).map((skill: string, idx: number) => (
                      <Badge key={idx} variant="secondary">{skill}</Badge>
                    ))}
                    {parseSkills(selectedCreator.skills).length === 0 && (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground">简介</Label>
                  <p className="mt-1 text-sm">{selectedCreator.bio || '-'}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}

// Creator Form Component
function CreatorForm({ 
  formData, 
  setFormData, 
  skillInput, 
  setSkillInput, 
  addSkill, 
  removeSkill 
}: {
  formData: any;
  setFormData: (data: any) => void;
  skillInput: string;
  setSkillInput: (value: string) => void;
  addSkill: () => void;
  removeSkill: (skill: string) => void;
}) {
  return (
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
          {formData.skills.map((skill: string, index: number) => (
            <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
              {skill} ×
            </Badge>
          ))}
        </div>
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
    </div>
  );
}
