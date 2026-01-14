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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { Plus, Pencil, Trash2, Eye, Star, Search, Filter } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const workTypes = [
  { value: "video", label: "视频" },
  { value: "animation", label: "动画" },
  { value: "short_film", label: "短片" },
  { value: "commercial", label: "商业广告" },
  { value: "social_media", label: "社交媒体" },
  { value: "web3", label: "Web3" },
  { value: "other", label: "其他" },
];

const defaultFormData = {
  title: "",
  titleEn: "",
  description: "",
  descriptionEn: "",
  coverImage: "",
  videoUrl: "",
  type: "video" as const,
  duration: "",
  priceRange: "",
  deliveryTime: "",
  featured: 0,
  status: "published" as const,
};

export default function AdminWorks() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<any>(null);
  const [formData, setFormData] = useState(defaultFormData);
  
  const { data: works, isLoading, refetch } = trpc.works.list.useQuery({});
  
  const createWork = trpc.works.create.useMutation({
    onSuccess: () => {
      toast.success("作品创建成功");
      setIsAddDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error("创建失败: " + error.message);
    },
  });

  const updateWork = trpc.works.update.useMutation({
    onSuccess: () => {
      toast.success("作品更新成功");
      setIsEditDialogOpen(false);
      setSelectedWork(null);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error("更新失败: " + error.message);
    },
  });

  const deleteWork = trpc.works.delete.useMutation({
    onSuccess: () => {
      toast.success("作品已删除");
      setDeleteDialogOpen(false);
      setSelectedWork(null);
      refetch();
    },
    onError: (error) => {
      toast.error("删除失败: " + error.message);
    },
  });

  const handleCreate = () => {
    if (!formData.title || !formData.coverImage) {
      toast.error("请填写必填字段");
      return;
    }
    createWork.mutate(formData);
  };

  const handleUpdate = () => {
    if (!selectedWork || !formData.title || !formData.coverImage) {
      toast.error("请填写必填字段");
      return;
    }
    updateWork.mutate({
      id: selectedWork.id,
      ...formData,
    });
  };

  const handleDelete = () => {
    if (!selectedWork) return;
    deleteWork.mutate({ id: selectedWork.id });
  };

  const openEditDialog = (work: any) => {
    setSelectedWork(work);
    setFormData({
      title: work.title || "",
      titleEn: work.titleEn || "",
      description: work.description || "",
      descriptionEn: work.descriptionEn || "",
      coverImage: work.coverImage || "",
      videoUrl: work.videoUrl || "",
      type: work.type || "video",
      duration: work.duration || "",
      priceRange: work.priceRange || "",
      deliveryTime: work.deliveryTime || "",
      featured: work.featured || 0,
      status: work.status || "published",
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (work: any) => {
    setSelectedWork(work);
    setDeleteDialogOpen(true);
  };

  const resetForm = () => {
    setFormData(defaultFormData);
  };

  const filteredWorks = works?.filter((work: any) => {
    const matchesSearch = work.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          work.titleEn?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || work.type === filterType;
    return matchesSearch && matchesType;
  }) || [];

  const getTypeLabel = (type: string) => {
    return workTypes.find(t => t.value === type)?.label || type;
  };

  // Form component for reuse
  const WorkForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">标题 (中文) *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="作品标题"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="titleEn">标题 (英文)</Label>
          <Input
            id="titleEn"
            value={formData.titleEn}
            onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
            placeholder="Work Title"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">类型 *</Label>
          <Select
            value={formData.type}
            onValueChange={(value: any) => setFormData({ ...formData, type: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="选择类型" />
            </SelectTrigger>
            <SelectContent>
              {workTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">时长</Label>
          <Input
            id="duration"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            placeholder="例如: 2:30"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="coverImage">封面图片URL *</Label>
        <Input
          id="coverImage"
          value={formData.coverImage}
          onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
          placeholder="https://..."
        />
        {formData.coverImage && (
          <img src={formData.coverImage} alt="预览" className="w-32 h-20 object-cover rounded mt-2" />
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="videoUrl">视频URL</Label>
        <Input
          id="videoUrl"
          value={formData.videoUrl}
          onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
          placeholder="https://..."
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">描述 (中文)</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="作品描述..."
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="descriptionEn">描述 (英文)</Label>
        <Textarea
          id="descriptionEn"
          value={formData.descriptionEn}
          onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
          placeholder="Work description..."
          rows={3}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="priceRange">价格范围</Label>
          <Input
            id="priceRange"
            value={formData.priceRange}
            onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
            placeholder="例如: $500-$1000"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="deliveryTime">交付时间</Label>
          <Input
            id="deliveryTime"
            value={formData.deliveryTime}
            onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
            placeholder="例如: 3-5天"
          />
        </div>
      </div>
      {isEdit && (
        <div className="space-y-2">
          <Label htmlFor="status">状态</Label>
          <Select
            value={formData.status}
            onValueChange={(value: any) => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="published">已发布</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="featured"
          checked={formData.featured === 1}
          onChange={(e) => setFormData({ ...formData, featured: e.target.checked ? 1 : 0 })}
          className="rounded"
        />
        <Label htmlFor="featured">设为精选作品</Label>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">作品管理</h1>
            <p className="text-muted-foreground">管理所有AI创作作品</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                添加作品
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>添加新作品</DialogTitle>
                <DialogDescription>填写作品信息以添加到作品库</DialogDescription>
              </DialogHeader>
              <WorkForm />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleCreate} disabled={createWork.isPending}>
                  {createWork.isPending ? "创建中..." : "创建作品"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setSelectedWork(null);
            resetForm();
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>编辑作品</DialogTitle>
              <DialogDescription>修改作品信息</DialogDescription>
            </DialogHeader>
            <WorkForm isEdit />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleUpdate} disabled={updateWork.isPending}>
                {updateWork.isPending ? "保存中..." : "保存修改"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除</AlertDialogTitle>
              <AlertDialogDescription>
                确定要删除作品 "{selectedWork?.title}" 吗？此操作无法撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteWork.isPending ? "删除中..." : "确认删除"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索作品..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="筛选类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  {workTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Works Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>作品列表</CardTitle>
              <CardDescription>
                共 {filteredWorks.length} 个作品
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">加载中...</div>
              ) : filteredWorks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暂无作品数据
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">封面</TableHead>
                      <TableHead>标题</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>时长</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>精选</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWorks.map((work: any) => (
                      <TableRow key={work.id}>
                        <TableCell>
                          <img
                            src={work.coverImage}
                            alt={work.title}
                            className="w-16 h-10 object-cover rounded"
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          <div>
                            <p>{work.title}</p>
                            {work.titleEn && (
                              <p className="text-sm text-muted-foreground">{work.titleEn}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                            {getTypeLabel(work.type)}
                          </span>
                        </TableCell>
                        <TableCell>{work.duration || "-"}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            work.status === 'published' 
                              ? 'bg-green-500/10 text-green-500' 
                              : 'bg-gray-500/10 text-gray-500'
                          }`}>
                            {work.status === 'published' ? '已发布' : '草稿'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {work.featured === 1 && (
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => window.open(work.videoUrl || work.coverImage, '_blank')}
                              title="预览"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => openEditDialog(work)}
                              title="编辑"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:text-destructive" 
                              onClick={() => openDeleteDialog(work)}
                              title="删除"
                            >
                              <Trash2 className="h-4 w-4" />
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
      </div>
    </AdminLayout>
  );
}
