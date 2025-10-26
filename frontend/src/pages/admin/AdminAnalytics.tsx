import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Tab, Tabs, ProgressBar, Badge } from 'react-bootstrap';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ComposedChart
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Store,
  ShoppingBag,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Filter,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  MapPin,
  Award,
  Target,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  IndianRupee
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatCurrency } from '../../utils/currencyUtils';
import { adminService, SystemStats } from '../../services/adminService';

interface AnalyticsData {
  revenueByPeriod: Array<{
    period: string;
    revenue: number;
    orders: number;
    growth: number;
  }>;
  userGrowth: Array<{
    period: string;
    newUsers: number;
    activeUsers: number;
    retention: number;
  }>;
  restaurantPerformance: Array<{
    name: string;
    orders: number;
    revenue: number;
    rating: number;
    growth: number;
  }>;
  orderAnalytics: {
    byStatus: Array<{
      status: string;
      count: number;
      percentage: number;
    }>;
    byTime: Array<{
      hour: number;
      orders: number;
    }>;
    byDay: Array<{
      day: string;
      orders: number;
      revenue: number;
    }>;
  };
  customerInsights: {
    averageOrderValue: number;
    customerLifetimeValue: number;
    repeatPurchaseRate: number;
    topCustomers: Array<{
      name: string;
      totalSpent: number;
      orderCount: number;
      lastOrder: string;
    }>;
  };
  geographicData: Array<{
    region: string;
    orders: number;
    revenue: number;
    users: number;
  }>;
}

const AdminAnalytics: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      window.location.href = '/login';
      return;
    }

    fetchAnalyticsData();
  }, [isAuthenticated, user, selectedPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsResponse, analyticsResponse] = await Promise.all([
        adminService.getSystemStats(selectedPeriod),
        adminService.getAnalyticsData('comprehensive', undefined, undefined)
      ]);

      setSystemStats(statsResponse);
      setAnalyticsData(analyticsResponse);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  const handleExport = async (format: 'CSV' | 'PDF') => {
    try {
      const blob = await adminService.exportData('analytics', format, {
        period: selectedPeriod,
        metric: selectedMetric
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${selectedPeriod}days.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError('Failed to export analytics data');
    }
  };

  const renderKPICard = (title: string, value: string | number, icon: React.ReactNode, trend?: { value: number; isPositive: boolean }, subtitle?: string) => (
    <Card className="h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted mb-1 small">{title}</p>
            <h4 className="mb-1">{value}</h4>
            {subtitle && <p className="text-muted small mb-1">{subtitle}</p>}
            {trend && (
              <small className={`d-flex align-items-center ${trend.isPositive ? 'text-success' : 'text-danger'}`}>
                {trend.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span className="ms-1">{Math.abs(trend.value)}% vs last period</span>
              </small>
            )}
          </div>
          <div className="text-primary">
            {icon}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  const renderChartCard = (title: string, children: React.ReactNode, icon?: React.ReactNode) => (
    <Card>
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h6 className="mb-0 d-flex align-items-center">
            {icon && <span className="me-2">{icon}</span>}
            {title}
          </h6>
          <Button variant="outline-secondary" size="sm">
            <Eye size={14} />
          </Button>
        </div>
      </Card.Header>
      <Card.Body>
        {children}
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading analytics...</span>
        </div>
        <p className="mt-3">Loading analytics data...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <AlertTriangle className="me-2" />
          {error}
          <Button variant="outline-danger" size="sm" className="ms-3" onClick={handleRefresh}>
            <RefreshCw size={14} className="me-1" />
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Analytics Dashboard</h2>
          <p className="text-muted mb-0">Comprehensive insights into your platform performance</p>
        </div>
        <div className="d-flex gap-2">
          <Form.Select
            size="sm"
            style={{ width: 'auto' }}
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            aria-label="Select time period"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="365">Last year</option>
          </Form.Select>
          <Button variant="outline-primary" size="sm" onClick={handleRefresh}>
            <RefreshCw size={14} className="me-1" />
            Refresh
          </Button>
          <Button variant="outline-secondary" size="sm" onClick={() => handleExport('CSV')}>
            <Download size={14} className="me-1" />
            Export CSV
          </Button>
          <Button variant="outline-secondary" size="sm" onClick={() => handleExport('PDF')}>
            <Download size={14} className="me-1" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {systemStats && (
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            {renderKPICard(
              'Total Revenue',
              formatPrice(systemStats.totalRevenue),
              <IndianRupee size={24} />,
              { value: 12.5, isPositive: true }
            )}
          </Col>
          <Col md={3} className="mb-3">
            {renderKPICard(
              'Total Orders',
              systemStats.totalOrders.toLocaleString(),
              <ShoppingBag size={24} />,
              { value: 8.3, isPositive: true }
            )}
          </Col>
          <Col md={3} className="mb-3">
            {renderKPICard(
              'Active Users',
              systemStats.activeUsers.toLocaleString(),
              <Users size={24} />,
              { value: 15.2, isPositive: true }
            )}
          </Col>
          <Col md={3} className="mb-3">
            {renderKPICard(
              'Avg Order Value',
              formatPrice(systemStats.averageOrderValue),
              <Target size={24} />
            )}
          </Col>
        </Row>
      )}

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'overview')}
        className="mb-4"
      >
        {/* Overview Tab */}
        <Tab eventKey="overview" title="Overview">
          <Row className="mb-4">
            {/* Revenue Trend */}
            <Col md={8}>
              {renderChartCard(
                'Revenue & Orders Trend',
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={analyticsData?.revenueByPeriod || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis yAxisId="left" tickFormatter={(value) => `₹${(value/1000)}K`} />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        name === 'revenue' ? formatPrice(value) : value,
                        name === 'revenue' ? 'Revenue' : 'Orders'
                      ]}
                    />
                    <Legend />
                    <Bar yAxisId="right" dataKey="orders" fill="#8884d8" name="orders" />
                    <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={3} name="revenue" />
                  </ComposedChart>
                </ResponsiveContainer>,
                <LineChartIcon size={16} />
              )}
            </Col>

            {/* Order Status Distribution */}
            <Col md={4}>
              {renderChartCard(
                'Order Status Distribution',
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData?.orderAnalytics.byStatus || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="count"
                      label={({ status, percentage }) => `${status}: ${percentage}%`}
                    >
                      {analyticsData?.orderAnalytics.byStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#28a745', '#ffc107', '#17a2b8', '#dc3545'][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>,
                <PieChartIcon size={16} />
              )}
            </Col>
          </Row>

          <Row>
            {/* User Growth */}
            <Col md={6}>
              {renderChartCard(
                'User Growth',
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={analyticsData?.userGrowth || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="newUsers" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="activeUsers" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>,
                <Users size={16} />
              )}
            </Col>

            {/* Geographic Distribution */}
            <Col md={6}>
              {renderChartCard(
                'Orders by Region',
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={analyticsData?.geographicData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="region" />
                    <YAxis />
                    <Tooltip formatter={(value) => [value, 'Orders']} />
                    <Bar dataKey="orders" fill="#ffc658" />
                  </BarChart>
                </ResponsiveContainer>,
                <MapPin size={16} />
              )}
            </Col>
          </Row>
        </Tab>

        {/* Revenue Analytics Tab */}
        <Tab eventKey="revenue" title="Revenue">
          <Row className="mb-4">
            <Col md={12}>
              {renderChartCard(
                'Revenue Analytics',
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={analyticsData?.revenueByPeriod || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis tickFormatter={(value) => `₹${(value/1000)}K`} />
                    <Tooltip formatter={(value: any) => [formatPrice(value), 'Revenue']} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#8884d8" />
                    <Line type="monotone" dataKey="growth" stroke="#ff7300" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>,
                <DollarSign size={16} />
              )}
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              {renderChartCard(
                'Revenue by Day of Week',
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData?.orderAnalytics.byDay || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis tickFormatter={(value) => `₹${(value/1000)}K`} />
                    <Tooltip formatter={(value: any) => [formatPrice(value), 'Revenue']} />
                    <Bar dataKey="revenue" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Col>
            <Col md={6}>
              {renderChartCard(
                'Customer Insights',
                <div className="p-3">
                  <Row className="g-3">
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Target className="text-primary me-2" size={20} />
                          <span className="fw-bold small">Avg Order Value</span>
                        </div>
                        <h5 className="mb-0">{formatPrice(analyticsData?.customerInsights.averageOrderValue || 0)}</h5>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Award className="text-success me-2" size={20} />
                          <span className="fw-bold small">Customer LTV</span>
                        </div>
                        <h5 className="mb-0">{formatPrice(analyticsData?.customerInsights.customerLifetimeValue || 0)}</h5>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <RefreshCw className="text-info me-2" size={20} />
                          <span className="fw-bold small">Repeat Purchase</span>
                        </div>
                        <h5 className="mb-0">{analyticsData?.customerInsights.repeatPurchaseRate || 0}%</h5>
                      </div>
                    </Col>
                    <Col sm={6}>
                      <div className="bg-light p-3 rounded">
                        <div className="d-flex align-items-center mb-2">
                          <Star className="text-warning me-2" size={20} />
                          <span className="fw-bold small">Top Customer</span>
                        </div>
                        <h6 className="mb-0">{analyticsData?.customerInsights.topCustomers[0]?.name || 'N/A'}</h6>
                        <small className="text-muted">{formatPrice(analyticsData?.customerInsights.topCustomers[0]?.totalSpent || 0)}</small>
                      </div>
                    </Col>
                  </Row>
                </div>
              )}
            </Col>
          </Row>
        </Tab>

        {/* User Analytics Tab */}
        <Tab eventKey="users" title="Users">
          <Row className="mb-4">
            <Col md={8}>
              {renderChartCard(
                'User Acquisition & Retention',
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analyticsData?.userGrowth || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="newUsers" stroke="#8884d8" strokeWidth={2} name="New Users" />
                    <Line type="monotone" dataKey="activeUsers" stroke="#82ca9d" strokeWidth={2} name="Active Users" />
                    <Line type="monotone" dataKey="retention" stroke="#ffc658" strokeWidth={2} name="Retention %" />
                  </LineChart>
                </ResponsiveContainer>,
                <Users size={16} />
              )}
            </Col>
            <Col md={4}>
              {renderChartCard(
                'User Activity Heatmap',
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={analyticsData?.orderAnalytics.byTime || []}>
                    <CartesianGrid />
                    <XAxis dataKey="hour" name="Hour" />
                    <YAxis dataKey="orders" name="Orders" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter dataKey="orders" fill="#8884d8" />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </Col>
          </Row>

          <Row>
            <Col md={12}>
              {renderChartCard(
                'Top Customers',
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Total Spent</th>
                        <th>Order Count</th>
                        <th>Avg Order Value</th>
                        <th>Last Order</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData?.customerInsights.topCustomers.map((customer, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{customer.name}</strong>
                          </td>
                          <td>{formatPrice(customer.totalSpent)}</td>
                          <td>{customer.orderCount}</td>
                          <td>{formatPrice(customer.totalSpent / customer.orderCount)}</td>
                          <td>{new Date(customer.lastOrder).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>,
                <Award size={16} />
              )}
            </Col>
          </Row>
        </Tab>

        {/* Restaurant Analytics Tab */}
        <Tab eventKey="restaurants" title="Restaurants">
          <Row className="mb-4">
            <Col md={12}>
              {renderChartCard(
                'Restaurant Performance',
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData?.restaurantPerformance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="orders" fill="#8884d8" name="Orders" />
                    <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="Revenue (₹)" />
                  </BarChart>
                </ResponsiveContainer>,
                <Store size={16} />
              )}
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              {renderChartCard(
                'Restaurant Ratings Distribution',
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={analyticsData?.restaurantPerformance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip formatter={(value: any) => [value, 'Rating']} />
                    <Bar dataKey="rating" fill="#ffc658" />
                  </BarChart>
                </ResponsiveContainer>,
                <Star size={16} />
              )}
            </Col>
            <Col md={6}>
              {renderChartCard(
                'Growth by Restaurant',
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={analyticsData?.restaurantPerformance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [`${value}%`, 'Growth']} />
                    <Bar dataKey="growth" fill="#ff7300" />
                  </BarChart>
                </ResponsiveContainer>,
                <TrendingUp size={16} />
              )}
            </Col>
          </Row>
        </Tab>

        {/* Geographic Analytics Tab */}
        <Tab eventKey="geographic" title="Geographic">
          <Row className="mb-4">
            <Col md={12}>
              {renderChartCard(
                'Regional Performance',
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={analyticsData?.geographicData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="region" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="orders" fill="#8884d8" name="Orders" />
                    <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="Revenue (₹)" />
                    <Line yAxisId="left" type="monotone" dataKey="users" stroke="#ff7300" strokeWidth={2} name="Users" />
                  </ComposedChart>
                </ResponsiveContainer>,
                <MapPin size={16} />
              )}
            </Col>
          </Row>

          <Row>
            <Col md={12}>
              {renderChartCard(
                'Regional Insights',
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Region</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                        <th>Users</th>
                        <th>Avg Order Value</th>
                        <th>Growth</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData?.geographicData.map((region, index) => (
                        <tr key={index}>
                          <td><strong>{region.region}</strong></td>
                          <td>{region.orders.toLocaleString()}</td>
                          <td>{formatPrice(region.revenue)}</td>
                          <td>{region.users.toLocaleString()}</td>
                          <td>{formatPrice(region.revenue / region.orders)}</td>
                          <td>
                            <Badge bg="success">+12.5%</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Col>
          </Row>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default AdminAnalytics;
