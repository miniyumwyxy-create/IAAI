import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Film, Users, UserPlus, MessageSquare, Image, Video, TrendingUp, Activity, BarChart3, PieChart } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo } from "react";

// Simple bar chart component
function SimpleBarChart({ data, maxValue }: { data: { label: string; value: number; color: string }[]; maxValue: number }) {
  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${item.color}`}
              initial={{ width: 0 }}
              animate={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Donut chart component
function DonutChart({ data, total }: { data: { label: string; value: number; color: string }[]; total: number }) {
  const segments = useMemo(() => {
    let currentAngle = 0;
    return data.map((item) => {
      const percentage = total > 0 ? (item.value / total) * 100 : 0;
      const angle = (percentage / 100) * 360;
      const segment = {
        ...item,
        percentage,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
      };
      currentAngle += angle;
      return segment;
    });
  }, [data, total]);

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          {segments.map((segment, index) => {
            const radius = 40;
            const circumference = 2 * Math.PI * radius;
            const strokeDasharray = (segment.percentage / 100) * circumference;
            const strokeDashoffset = segments
              .slice(0, index)
              .reduce((acc, s) => acc - (s.percentage / 100) * circumference, 0);

            return (
              <circle
                key={index}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                strokeWidth="12"
                className={segment.color.replace('bg-', 'stroke-')}
                strokeDasharray={`${strokeDasharray} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dasharray 0.8s ease' }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold">{total}</div>
            <div className="text-xs text-muted-foreground">总计</div>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {segments.map((segment, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${segment.color}`} />
            <span className="text-sm text-muted-foreground">{segment.label}</span>
            <span className="text-sm font-medium ml-auto">{segment.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: works } = trpc.works.list.useQuery({});
  const { data: leads } = trpc.leads.list.useQuery({});
  const { data: applications } = trpc.applications.list.useQuery({});
  const { data: creators } = trpc.creators.list.useQuery({});

  // Calculate detailed stats
  const workStats = useMemo(() => {
    if (!works) return { total: 0, image: 0, video: 0, featured: 0 };
    const imageWorks = works.filter((w: any) => 
      w.type === 'image' || w.type === 'illustration' || w.type === 'design'
    ).length;
    const videoWorks = works.filter((w: any) => 
      w.type === 'video' || w.type === 'animation' || w.type === 'short-film'
    ).length;
    const featuredWorks = works.filter((w: any) => w.featured).length;
    return {
      total: works.length,
      image: imageWorks,
      video: videoWorks,
      featured: featuredWorks,
    };
  }, [works]);

  const leadStats = useMemo(() => {
    if (!leads) return { total: 0, new: 0, contacted: 0, converted: 0, closed: 0 };
    return {
      total: leads.length,
      new: leads.filter((l: any) => l.status === 'new').length,
      contacted: leads.filter((l: any) => l.status === 'contacted').length,
      converted: leads.filter((l: any) => l.status === 'converted').length,
      closed: leads.filter((l: any) => l.status === 'closed').length,
    };
  }, [leads]);

  const applicationStats = useMemo(() => {
    if (!applications) return { total: 0, pending: 0, approved: 0, rejected: 0 };
    return {
      total: applications.length,
      pending: applications.filter((a: any) => a.status === 'pending').length,
      approved: applications.filter((a: any) => a.status === 'approved').length,
      rejected: applications.filter((a: any) => a.status === 'rejected').length,
    };
  }, [applications]);

  // Main stats cards
  const mainStats = [
    {
      title: "图文作品",
      value: workStats.image,
      icon: Image,
      description: "插画/设计/图片",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "视频作品",
      value: workStats.video,
      icon: Video,
      description: "视频/动画/短片",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      trend: "+8%",
      trendUp: true,
    },
    {
      title: "客户线索",
      value: leadStats.total,
      icon: MessageSquare,
      description: `${leadStats.new} 个新线索`,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      trend: "+23%",
      trendUp: true,
    },
    {
      title: "创作者",
      value: creators?.length || 0,
      icon: Users,
      description: "活跃创作者",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      trend: "+5%",
      trendUp: true,
    },
  ];

  // Get recent items
  const recentLeads = leads?.slice(0, 5) || [];
  const recentApplications = applications?.slice(0, 5) || [];

  // Work type distribution data
  const workTypeData = [
    { label: "视频作品", value: workStats.video, color: "bg-purple-500" },
    { label: "图文作品", value: workStats.image, color: "bg-blue-500" },
    { label: "其他作品", value: Math.max(0, workStats.total - workStats.video - workStats.image), color: "bg-gray-500" },
  ];

  // Lead status distribution data
  const leadStatusData = [
    { label: "新线索", value: leadStats.new, color: "bg-green-500" },
    { label: "已联系", value: leadStats.contacted, color: "bg-blue-500" },
    { label: "已转化", value: leadStats.converted, color: "bg-purple-500" },
    { label: "已关闭", value: leadStats.closed, color: "bg-gray-500" },
  ];

  // Application status bar data
  const applicationBarData = [
    { label: "待审核", value: applicationStats.pending, color: "bg-orange-500" },
    { label: "已通过", value: applicationStats.approved, color: "bg-green-500" },
    { label: "已拒绝", value: applicationStats.rejected, color: "bg-red-500" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
            <p className="text-muted-foreground">欢迎回来，这是您的管理概览。</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Activity className="h-4 w-4" />
            <span>实时数据</span>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {mainStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-bold">{stat.value}</div>
                    <div className={`flex items-center text-xs ${stat.trendUp ? 'text-green-500' : 'text-red-500'}`}>
                      <TrendingUp className={`h-3 w-3 mr-1 ${!stat.trendUp && 'rotate-180'}`} />
                      {stat.trend}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
                {/* Decorative gradient */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${stat.bgColor.replace('/10', '')}`} />
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Work Type Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <PieChart className="h-5 w-5 text-blue-500" />
                  作品类型分布
                </CardTitle>
                <CardDescription>按类型统计作品数量</CardDescription>
              </CardHeader>
              <CardContent>
                <DonutChart data={workTypeData} total={workStats.total} />
              </CardContent>
            </Card>
          </motion.div>

          {/* Lead Status Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <PieChart className="h-5 w-5 text-green-500" />
                  线索状态分布
                </CardTitle>
                <CardDescription>按状态统计客户线索</CardDescription>
              </CardHeader>
              <CardContent>
                <DonutChart data={leadStatusData} total={leadStats.total} />
              </CardContent>
            </Card>
          </motion.div>

          {/* Application Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-5 w-5 text-orange-500" />
                  入驻申请统计
                </CardTitle>
                <CardDescription>申请审核状态概览</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center mb-4">
                    <div className="text-3xl font-bold">{applicationStats.total}</div>
                    <div className="text-sm text-muted-foreground">总申请数</div>
                  </div>
                  <SimpleBarChart 
                    data={applicationBarData} 
                    maxValue={Math.max(...applicationBarData.map(d => d.value), 1)} 
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10">
            <CardContent className="pt-6">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-500">{workStats.total}</div>
                  <div className="text-sm text-muted-foreground mt-1">作品总数</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-500">{workStats.featured}</div>
                  <div className="text-sm text-muted-foreground mt-1">精选作品</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-500">{leadStats.total}</div>
                  <div className="text-sm text-muted-foreground mt-1">客户线索</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-500">{creators?.length || 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">创作者</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Recent Leads */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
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
            transition={{ delay: 0.9 }}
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
          transition={{ delay: 1.0 }}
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
