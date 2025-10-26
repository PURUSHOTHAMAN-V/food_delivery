import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert, Tab, Tabs, ProgressBar } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer, AreaChart, Area } from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingBag,
  Star,
  Users,
  Clock,
  Award,
  Package,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatCurrency } from '../../utils/currencyUtils';
import { restaurantService } from '../../services/restaurantService';

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  customerRating: number;
  totalCustomers: number;
  revenueByMonth: Array<{ month: string; revenue: number }>;
  ordersByMonth: Array<{ month: string; orders: number }>;
  topSellingItems: Array<{ name: string; orders: number; revenue: number }>;
  orderStatusDistribution: Array<{ name: string; value: number; fill: string }>;
  customerSatisfaction: number;
  averageDeliveryTime: number;
  repeatCustomerRate: number;
}

const RestaurantAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('6'); // months

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);

      // Get restaurant data
      const myRestaurants = await restaurantService.getMyRestaurants();
      if (myRestaurants.length === 0) {
        setAnalyticsData(null);
        setLoading(false);
        return;
      }

      // Mock analytics data - in real implementation, this would come from backend API
      const mockData: AnalyticsData = {
        totalRevenue: 145000,
        totalOrders: 890,
        averageOrderValue: 163,
        customerRating: 4.3,
        totalCustomers: 650,
        revenueByMonth: [
          { month: "Jan", revenue: 8500 },
          { month: "Feb", revenue: 9200 },
          { month: "Mar", revenue: 11800 },
          { month: "Apr", revenue: 15200 },
          { month: "May", revenue: 18900 },
          { month: "Jun", revenue: 22600 }
        ],
        ordersByMonth: [
          { month: "Jan", orders: 52 },
          { month: "Feb", orders: 58 },
          { month: "Mar", orders: 72 },
          { month: "Apr", orders: 93 },
          { month: "May", orders: 116 },
          { month: "Jun", orders: 138 }
        ],
        topSellingItems: [
          { name: "Chicken Dum Biryani", orders: 145, revenue: 43355 },
          { name: "Butter Chicken", orders: 98, revenue: 28282 },
          { name: "Paneer Tikka Masala", orders: 87, revenue: 22533 },
          { name: "Masala Dosa", orders: 134, revenue: 17366 }
        ],
        orderStatusDistribution: [
          { name: 'Delivered', value: 780, fill: '#28a745' },
          { name: 'Preparing', value: 45, fill: '#ffc107' },
          { name: 'Ready', value: 35, fill: '#17a2b8' },
          { name: 'Cancelled', value: 30, fill: '#dc3545' }
        ],
        customerSatisfaction: 92,
        averageDeliveryTime: 38,
        repeatCustomerRate: 68
      };

      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      // TODO: Add proper error handling
    } finally {
      setLoading(false);
    }
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ReactNode, trend?: { value: number; isPositive: boolean }) => (
    <Card className="h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted mb-1">{title}</p>
            <h3 className="mb-0">{value}</h3>
            {trend && (
              <small className={`text-${trend.isPositive ? 'success' : 'danger'} d-flex align-items-center mt-1`}>
                {trend.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span className="ms-1">{Math.abs(trend.value)}% from last period</span>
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

  if (user?.role !== 'RESTAURANT_OWNER') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h5>Access Denied</h5>
          <p>You need to be logged in as a restaurant owner to view analytics.</p>
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading analytics...</p>
      </Container>
    );
  }

  if (!analyticsData) {
    return (
      <Container className="py-5">
        <Alert variant="info">
          <h5>No Data Available</h5>
          <p>You haven't created a restaurant yet or there is no analytics data available.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Restaurant Analytics</h2>
        <div className="d-flex gap-2">
          <select
            className="form-select"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="1">Last month</option>
            <option value="3">Last 3 months</option>
            <option value="6">Last 6 months</option>
            <option value="12">Last year</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Total Revenue',
            formatPrice(analyticsData.totalRevenue),
            <IndianRupee size={32} />,
            { value: 15, isPositive: true }
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Total Orders',
            analyticsData.totalOrders.toLocaleString(),
            <ShoppingBag size={32} />,
            { value: 12, isPositive: true }
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Avg Order Value',
            formatPrice(analyticsData.averageOrderValue),
            <IndianRupee size={32} />,
            { value: 8, isPositive: true }
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Customer Rating',
            `${analyticsData.customerRating} ⭐`,
            <Star size={32} />,
            { value: 5, isPositive: true }
          )}
        </Col>
      </Row>

      {/* Additional Stats */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Total Customers',
            analyticsData.totalCustomers.toLocaleString(),
            <Users size={24} />
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Avg Delivery Time',
            `${analyticsData.averageDeliveryTime} min`,
            <Clock size={24} />
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Repeat Customers',
            `${analyticsData.repeatCustomerRate}%`,
            <Award size={24} />
          )}
        </Col>
        <Col md={3} className="mb-3">
          {renderStatsCard(
            'Satisfaction Rate',
            `${analyticsData.customerSatisfaction}%`,
            <Package size={24} />
          )}
        </Col>
      </Row>

      {/* Charts Section */}
      <Row className="mb-4">
        {/* Revenue Chart */}
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Revenue Trends</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.revenueByMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value: any) => `₹${(value/1000)}K`} />
                  <Tooltip formatter={(value: any) => [formatPrice(value as number), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        {/* Top Selling Items */}
        <Col md={4}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Top Selling Items</h5>
            </Card.Header>
            <Card.Body>
              {analyticsData.topSellingItems.map((item, index) => (
                <div key={index} className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="mb-1">{item.name}</h6>
                    <small className="text-muted">{item.orders} orders</small>
                  </div>
                  <div className="text-end">
                    <div className="fw-bold">{formatPrice(item.revenue)}</div>
                    <ProgressBar
                      now={(item.revenue / analyticsData.topSellingItems[0].revenue) * 100}
                      style={{ height: '4px', width: '60px' }}
                      variant={index === 0 ? 'success' : index === 1 ? 'info' : 'warning'}
                    />
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        {/* Order Volume Chart */}
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Order Volume Trends</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData.ordersByMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        {/* Order Status Distribution */}
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Order Status Distribution</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.orderStatusDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Performance Insights */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Performance Insights</h5>
            </Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={4}>
                  <div className="bg-light p-3 rounded">
                    <div className="d-flex align-items-center mb-2">
                      <TrendingUp className="text-success me-2" size={20} />
                      <span className="fw-bold">Revenue Growth</span>
                    </div>
                    <h4 className="mb-0 text-success">+15.2%</h4>
                    <small className="text-muted">vs last month</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="bg-light p-3 rounded">
                    <div className="d-flex align-items-center mb-2">
                      <Users className="text-primary me-2" size={20} />
                      <span className="fw-bold">New Customers</span>
                    </div>
                    <h4 className="mb-0 text-primary">+23</h4>
                    <small className="text-muted">this month</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="bg-light p-3 rounded">
                    <div className="d-flex align-items-center mb-2">
                      <Clock className="text-warning me-2" size={20} />
                      <span className="fw-bold">Avg Prep Time</span>
                    </div>
                    <h4 className="mb-0 text-warning">24 min</h4>
                    <small className="text-muted">target: 25 min</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default RestaurantAnalytics;
