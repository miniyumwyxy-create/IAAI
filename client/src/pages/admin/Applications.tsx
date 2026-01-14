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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { trpc } from "@/lib/trpc";
import { Check, X, Eye, Search, Filter, Mail, Phone, MapPin, Link as LinkIcon, Calendar } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function AdminApplications() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const { data: applications, isLoading, refetch } = trpc.applications.list.useQuery({});
  const updateStatus = trpc.applications.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("状态更新成功");
      refetch();
      setIsDetailOpen(false);
    },
    onError: (error) => {
      toast.error("更新失败: " + error.message);
    },
  });

  const filteredApplications = applications?.filter((app: any) => {
    const matchesSearch = app.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleApprove = (id: number) => {
    updateStatus.mutate({ id, status: 'approved' });
  };

  const handleReject = (id: number) => {
    updateStatus.mutate({ id, status: 'rejected' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">待审核</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">已通过</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">已拒绝</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight">入驻申请审核</h1>
          <p className="text-muted-foreground">审核创作者的入驻申请</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{applications?.length || 0}</div>
              <p className="text-xs text-muted-foreground">总申请数</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-orange-500">
                {applications?.filter((a: any) => a.status === 'pending').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">待审核</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-500">
                {applications?.filter((a: any) => a.status === 'approved').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">已通过</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-500">
                {applications?.filter((a: any) => a.status === 'rejected').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">已拒绝</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索申请人..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="筛选状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applications Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>申请列表</CardTitle>
              <CardDescription>
                共 {filteredApplications.length} 条申请
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">加载中...</div>
              ) : filteredApplications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暂无申请数据
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>申请人</TableHead>
                      <TableHead>联系方式</TableHead>
                      <TableHead>技能</TableHead>
                      <TableHead>申请时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApplications.map((app: any) => (
                      <TableRow key={app.id}>
                        <TableCell className="font-medium">
                          <div>
                            <p>{app.name}</p>
                            {app.location && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {app.location}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {app.email}
                            </p>
                            {app.phone && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {app.phone}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {parseSkills(app.skills).slice(0, 3).map((skill: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {parseSkills(app.skills).length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{parseSkills(app.skills).length - 3}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(app.createdAt)}
                          </span>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(app.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setSelectedApplication(app);
                                setIsDetailOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {app.status === 'pending' && (
                              <>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-green-500 hover:text-green-600"
                                  onClick={() => handleApprove(app.id)}
                                  disabled={updateStatus.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-red-500 hover:text-red-600"
                                  onClick={() => handleReject(app.id)}
                                  disabled={updateStatus.isPending}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            )}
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
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>申请详情</DialogTitle>
              <DialogDescription>查看申请人的完整信息</DialogDescription>
            </DialogHeader>
            {selectedApplication && (
              <div className="space-y-6 py-4">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold">基本信息</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">姓名</p>
                      <p className="font-medium">{selectedApplication.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">状态</p>
                      {getStatusBadge(selectedApplication.status)}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">邮箱</p>
                      <p className="font-medium">{selectedApplication.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">电话</p>
                      <p className="font-medium">{selectedApplication.phone || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">地区</p>
                      <p className="font-medium">{selectedApplication.location || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">年收入</p>
                      <p className="font-medium">{selectedApplication.annualEarnings || '-'}</p>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <h3 className="font-semibold">技能</h3>
                  <div className="flex flex-wrap gap-2">
                    {parseSkills(selectedApplication.skills).map((skill: string, index: number) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                {selectedApplication.experience && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">创作经验</h3>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg">{selectedApplication.experience}</p>
                  </div>
                )}

                {/* Portfolio */}
                {selectedApplication.portfolio && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">作品集</h3>
                    <a 
                      href={selectedApplication.portfolio} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      <LinkIcon className="h-3 w-3" />
                      {selectedApplication.portfolio}
                    </a>
                  </div>
                )}

                {/* Social Links */}
                {selectedApplication.socialLinks && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">社交媒体</h3>
                    <p className="text-sm">{selectedApplication.socialLinks}</p>
                  </div>
                )}

                {/* Motivation */}
                {selectedApplication.motivation && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">申请动机</h3>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg">{selectedApplication.motivation}</p>
                  </div>
                )}

                {/* Timestamps */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    申请时间: {formatDate(selectedApplication.createdAt)}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              {selectedApplication?.status === 'pending' && (
                <>
                  <Button 
                    variant="outline" 
                    className="text-red-500 border-red-500/20 hover:bg-red-500/10"
                    onClick={() => handleReject(selectedApplication.id)}
                    disabled={updateStatus.isPending}
                  >
                    <X className="mr-2 h-4 w-4" />
                    拒绝
                  </Button>
                  <Button 
                    className="bg-green-500 hover:bg-green-600"
                    onClick={() => handleApprove(selectedApplication.id)}
                    disabled={updateStatus.isPending}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    通过
                  </Button>
                </>
              )}
              {selectedApplication?.status !== 'pending' && (
                <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
                  关闭
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
