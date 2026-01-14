import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Film, Users, UserPlus, MessageSquare, TrendingUp, Eye, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const { data: works } = trpc.works.list.useQuery({});
  const { data: leads } = trpc.leads.list.useQuery({});
  const { data: applications } = trpc.applications.list.useQuery({});
  const { data: creators } = trpc.creators.list.useQuery({});

  const stats = [
    {
      title: "作品总数",
      value: works?.length || 0,
      icon: Film,
      description: "已发布作品",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "创作者",
      value: creators?.length || 0,
      icon: Users,
      description: "活跃创作者",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "入驻申请",
      value: applications?.filter((a: any) => a.status === 'pending').length || 0,
      icon: UserPlus,
      description: "待审核申请",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      title: "客户线索",
      value: leads?.filter((l: any) => l.status === 'new').length || 0,
      icon: MessageSquare,
      description: "新线索",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ];

  // Get recent items
  const recentLeads = leads?.slice(0, 5) || [];
  const recentApplications = applications?.slice(0, 5) || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
          <p className="text-muted-foreground">欢迎回来，这是您的管理概览。</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Recent Leads */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-purple-500" />
                  最新客户线索
                </CardTitle>
                <CardDescription>最近收到的客户咨询</CardDescription>
              </CardHeader>
              <CardContent>
                {recentLeads.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">暂无客户线索</p>
                ) : (
                  <div className="space-y-4">
                    {recentLeads.map((lead: any) => (
                      <div key={lead.id} className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none">{lead.contactName}</p>
                          <p className="text-sm text-muted-foreground">{lead.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            lead.status === 'new' 
                              ? 'bg-green-500/10 text-green-500' 
                              : lead.status === 'contacted'
                              ? 'bg-blue-500/10 text-blue-500'
                              : 'bg-gray-500/10 text-gray-500'
                          }`}>
                            {lead.status === 'new' ? '新' : lead.status === 'contacted' ? '已联系' : lead.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Applications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-orange-500" />
                  最新入驻申请
                </CardTitle>
                <CardDescription>最近收到的创作者申请</CardDescription>
              </CardHeader>
              <CardContent>
                {recentApplications.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">暂无入驻申请</p>
                ) : (
                  <div className="space-y-4">
                    {recentApplications.map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none">{app.name}</p>
                          <p className="text-sm text-muted-foreground">{app.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            app.status === 'pending' 
                              ? 'bg-orange-500/10 text-orange-500' 
                              : app.status === 'approved'
                              ? 'bg-green-500/10 text-green-500'
                              : 'bg-red-500/10 text-red-500'
                          }`}>
                            {app.status === 'pending' ? '待审核' : app.status === 'approved' ? '已通过' : '已拒绝'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>快速操作</CardTitle>
              <CardDescription>常用管理功能入口</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <a href="/admin/works" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors">
                  <Film className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">管理作品</p>
                    <p className="text-sm text-muted-foreground">添加或编辑作品</p>
                  </div>
                </a>
                <a href="/admin/applications" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors">
                  <UserPlus className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="font-medium">审核申请</p>
                    <p className="text-sm text-muted-foreground">处理入驻申请</p>
                  </div>
                </a>
                <a href="/admin/leads" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors">
                  <MessageSquare className="h-5 w-5 text-purple-500" />
                  <div>
                    <p className="font-medium">查看线索</p>
                    <p className="text-sm text-muted-foreground">跟进客户咨询</p>
                  </div>
                </a>
                <a href="/admin/creators" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors">
                  <Users className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">创作者</p>
                    <p className="text-sm text-muted-foreground">管理创作者信息</p>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
