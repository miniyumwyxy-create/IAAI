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
import { Eye, Search, Filter, Mail, Phone, Building, Calendar, DollarSign, Clock, FileText, Link as LinkIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

const statusOptions = [
  { value: "new", label: "新线索", color: "bg-green-500/10 text-green-500 border-green-500/20" },
  { value: "contacted", label: "已联系", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  { value: "in_progress", label: "进行中", color: "bg-orange-500/10 text-orange-500 border-orange-500/20" },
  { value: "completed", label: "已完成", color: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
  { value: "cancelled", label: "已取消", color: "bg-gray-500/10 text-gray-500 border-gray-500/20" },
];

export default function AdminLeads() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const { data: leads, isLoading, refetch } = trpc.leads.list.useQuery({});
  const updateStatus = trpc.leads.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("状态更新成功");
      refetch();
    },
    onError: (error: any) => {
      toast.error("更新失败: " + error.message);
    },
  });

  const filteredLeads = leads?.filter((lead: any) => {
    const matchesSearch = lead.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || lead.status === filterStatus;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleStatusChange = (id: number, status: string) => {
    updateStatus.mutate({ id, status: status as any });
  };

  const getStatusBadge = (status: string) => {
    const option = statusOptions.find(o => o.value === status);
    return (
      <Badge variant="outline" className={option?.color || ""}>
        {option?.label || status}
      </Badge>
    );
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">客户线索管理</h1>
          <p className="text-muted-foreground">管理和跟进客户咨询</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-5">
          {statusOptions.map((status) => (
            <Card key={status.value}>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">
                  {leads?.filter((l: any) => l.status === status.value).length || 0}
                </div>
                <p className="text-xs text-muted-foreground">{status.label}</p>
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
                  placeholder="搜索客户..."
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

        {/* Leads Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>线索列表</CardTitle>
              <CardDescription>
                共 {filteredLeads.length} 条线索
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">加载中...</div>
              ) : filteredLeads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暂无线索数据
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>客户信息</TableHead>
                      <TableHead>联系方式</TableHead>
                      <TableHead>项目类型</TableHead>
                      <TableHead>预算</TableHead>
                      <TableHead>提交时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLeads.map((lead: any) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">
                          <div>
                            <p>{lead.contactName}</p>
                            {lead.companyName && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Building className="h-3 w-3" />
                                {lead.companyName}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {lead.email}
                            </p>
                            {lead.phone && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {lead.phone}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{lead.projectType || '-'}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{lead.budget || '-'}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(lead.createdAt)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={lead.status} 
                            onValueChange={(value) => handleStatusChange(lead.id, value)}
                          >
                            <SelectTrigger className="w-[120px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {statusOptions.map((status) => (
                                <SelectItem key={status.value} value={status.value}>
                                  {status.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setSelectedLead(lead);
                              setIsDetailOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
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
              <DialogTitle>线索详情</DialogTitle>
              <DialogDescription>查看客户咨询的完整信息</DialogDescription>
            </DialogHeader>
            {selectedLead && (
              <div className="space-y-6 py-4">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold">客户信息</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">联系人</p>
                      <p className="font-medium">{selectedLead.contactName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">公司</p>
                      <p className="font-medium">{selectedLead.companyName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">邮箱</p>
                      <p className="font-medium">{selectedLead.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">电话</p>
                      <p className="font-medium">{selectedLead.phone || '-'}</p>
                    </div>
                    {selectedLead.whatsapp && (
                      <div>
                        <p className="text-sm text-muted-foreground">WhatsApp</p>
                        <p className="font-medium">{selectedLead.whatsapp}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground">状态</p>
                      {getStatusBadge(selectedLead.status)}
                    </div>
                  </div>
                </div>

                {/* Project Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold">项目信息</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">项目类型</p>
                        <p className="font-medium">{selectedLead.projectType || '-'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">预算</p>
                        <p className="font-medium">{selectedLead.budget || '-'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">交付时间</p>
                        <p className="font-medium">{selectedLead.timeline || '-'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {selectedLead.description && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">项目描述</h3>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg whitespace-pre-wrap">{selectedLead.description}</p>
                  </div>
                )}

                {/* Reference Links */}
                {selectedLead.referenceLinks && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">参考链接</h3>
                    <div className="text-sm bg-muted/50 p-3 rounded-lg">
                      {selectedLead.referenceLinks.split('\n').map((link: string, index: number) => (
                        <a 
                          key={index}
                          href={link.trim()} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline flex items-center gap-1 mb-1"
                        >
                          <LinkIcon className="h-3 w-3" />
                          {link.trim()}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    提交时间: {formatDate(selectedLead.createdAt)}
                  </div>
                  {selectedLead.source && (
                    <div className="text-sm text-muted-foreground">
                      来源: {selectedLead.source}
                    </div>
                  )}
                </div>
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
