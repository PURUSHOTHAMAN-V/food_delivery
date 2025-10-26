import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Modal, InputGroup, Pagination, Dropdown } from 'react-bootstrap';
import {
  Search,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Trash2,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  AlertTriangle,
  Download,
  RefreshCw,
  MoreVertical,
  Shield,
  ShieldCheck,
  Users,
  Award,
  Clock,
  Star,
  IndianRupee,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/currencyUtils';
import { adminService, UserForAdmin } from '../../services/adminService';

interface UserFilters {
  page: number;
  size: number;
  search: string;
  role: string;
  status: string;
  sortBy: string;
  sortDirection: 'ASC' | 'DESC';
}

const UserManagement: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<UserForAdmin[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserForAdmin | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'verify' | 'suspend'>('view');
  const [filters, setFilters] = useState<UserFilters>({
    page: 0,
    size: 10,
    search: '',
    role: '',
    status: '',
    sortBy: 'createdAt',
    sortDirection: 'DESC'
  });
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      window.location.href = '/login';
      return;
    }

    fetchUsers();
  }, [isAuthenticated, user, filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await adminService.getAllUsers(filters);
      setUsers(response.users);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (userId: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED') => {
    try {
      await adminService.updateUserStatus(userId, status);
      fetchUsers();
    } catch (err: any) {
      setError('Failed to update user status');
    }
  };

  const handleVerify = async (userId: number) => {
    try {
      await adminService.verifyUser(userId);
      fetchUsers();
      setShowModal(false);
    } catch (err: any) {
      setError('Failed to verify user');
    }
  };

  const handleSuspend = async (userId: number) => {
    try {
      await adminService.updateUserStatus(userId, 'SUSPENDED');
      fetchUsers();
      setShowModal(false);
    } catch (err: any) {
      setError('Failed to suspend user');
    }
  };

  const handleDelete = async (userId: number) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await adminService.deleteUser(userId);
      fetchUsers();
    } catch (err: any) {
      setError('Failed to delete user');
    }
  };

  const handleViewDetails = (user: UserForAdmin) => {
    setSelectedUser(user);
    setModalType('view');
    setShowModal(true);
  };

  const handleEdit = (user: UserForAdmin) => {
    setSelectedUser(user);
    setModalType('edit');
    setShowModal(true);
  };

  const handleVerifyModal = (user: UserForAdmin) => {
    setSelectedUser(user);
    setModalType('verify');
    setShowModal(true);
  };

  const handleSuspendModal = (user: UserForAdmin) => {
    setSelectedUser(user);
    setModalType('suspend');
    setShowModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'INACTIVE': return 'secondary';
      case 'SUSPENDED': return 'danger';
      case 'PENDING': return 'warning';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle size={14} />;
      case 'SUSPENDED': return <XCircle size={14} />;
      case 'PENDING': return <Clock size={14} />;
      default: return <AlertTriangle size={14} />;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return <Shield size={14} />;
      case 'RESTAURANT': return <Award size={14} />;
      case 'CUSTOMER': return <User size={14} />;
      default: return <User size={14} />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'RESTAURANT': return 'info';
      case 'CUSTOMER': return 'primary';
      default: return 'secondary';
    }
  };

  const renderStatusBadge = (status: string) => (
    <Badge bg={getStatusColor(status)} className="d-flex align-items-center">
      {getStatusIcon(status)}
      <span className="ms-1">{status}</span>
    </Badge>
  );

  const renderRoleBadge = (role: string) => (
    <Badge bg={getRoleColor(role)} className="d-flex align-items-center">
      {getRoleIcon(role)}
      <span className="ms-1">{role}</span>
    </Badge>
  );

  const renderUserCard = (user: UserForAdmin) => (
    <Card key={user.id} className="mb-3">
      <Card.Body>
        <Row className="align-items-center">
          <Col md={4}>
            <div className="d-flex align-items-center">
              <div className="me-3">
                <h6 className="mb-1">{user.name}</h6>
                <p className="text-muted small mb-1">
                  <Mail size={12} className="me-1" />
                  {user.email}
                </p>
                <p className="text-muted small mb-0">
                  <Phone size={12} className="me-1" />
                  {user.phone}
                </p>
              </div>
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              {renderRoleBadge(user.role)}
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              {renderStatusBadge(user.status)}
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-1">
                <Star className="text-warning me-1" size={14} fill="currentColor" />
                <span className="fw-bold">{user.averageRating?.toFixed(1) || 'N/A'}</span>
              </div>
              <small className="text-muted">{user.totalOrders} orders</small>
            </div>
          </Col>
          <Col md={2}>
            <div className="d-flex gap-1 justify-content-end">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => handleViewDetails(user)}
              >
                <Eye size={14} />
              </Button>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => handleEdit(user)}
              >
                <Edit size={14} />
              </Button>
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" size="sm" id={`dropdown-${user.id}`}>
                  <MoreVertical size={14} />
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  {!user.isVerified && (
                    <Dropdown.Item onClick={() => handleVerifyModal(user)}>
                      <ShieldCheck size={14} className="me-2 text-success" />
                      Verify
                    </Dropdown.Item>
                  )}
                  {user.status === 'ACTIVE' && (
                    <Dropdown.Item onClick={() => handleSuspendModal(user)}>
                      <XCircle size={14} className="me-2 text-warning" />
                      Suspend
                    </Dropdown.Item>
                  )}
                  {user.status === 'SUSPENDED' && (
                    <Dropdown.Item onClick={() => handleStatusUpdate(user.id, 'ACTIVE')}>
                      <CheckCircle size={14} className="me-2 text-success" />
                      Activate
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item
                    onClick={() => handleDelete(user.id)}
                    className="text-danger"
                  >
                    <Trash2 size={14} className="me-2" />
                    Delete
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderModal = () => {
    if (!selectedUser) return null;

    return (
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'view' && 'User Details'}
            {modalType === 'edit' && 'Edit User'}
            {modalType === 'verify' && 'Verify User'}
            {modalType === 'suspend' && 'Suspend User'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalType === 'view' && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <h5>{selectedUser.name}</h5>
                  <p className="text-muted">{selectedUser.address}</p>
                  <div className="d-flex align-items-center mb-2">
                    {renderRoleBadge(selectedUser.role)}
                  </div>
                  <div className="d-flex align-items-center mb-2">
                    {renderStatusBadge(selectedUser.status)}
                  </div>
                  {selectedUser.isVerified && (
                    <Badge bg="success" className="d-flex align-items-center">
                      <ShieldCheck size={12} className="me-1" />
                      Verified
                    </Badge>
                  )}
                </Col>
                <Col md={6}>
                  <div className="mb-2">
                    <Mail size={14} className="me-2" />
                    {selectedUser.email}
                  </div>
                  <div className="mb-2">
                    <Phone size={14} className="me-2" />
                    {selectedUser.phone}
                  </div>
                  <div className="mb-2">
                    <Calendar size={14} className="me-2" />
                    Joined {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mb-2">
                    <MapPin size={14} className="me-2" />
                    {selectedUser.address}
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <ShoppingBag className="text-primary mb-2" size={24} />
                      <h6>{selectedUser.totalOrders}</h6>
                      <small className="text-muted">Total Orders</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <IndianRupee className="text-success mb-2" size={24} />
                      <h6>{formatPrice(selectedUser.totalSpent || 0)}</h6>
                      <small className="text-muted">Total Spent</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <Star className="text-warning mb-2" size={24} fill="currentColor" />
                      <h6>{selectedUser.averageRating?.toFixed(1) || 'N/A'}</h6>
                      <small className="text-muted">Avg Rating</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <Award className="text-info mb-2" size={24} />
                      <h6>{selectedUser.isVerified ? 'Yes' : 'No'}</h6>
                      <small className="text-muted">Verified</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {selectedUser.role === 'RESTAURANT' && selectedUser.restaurantInfo && (
                <div className="mb-3">
                  <h6>Restaurant Information</h6>
                  <Card>
                    <Card.Body>
                      <Row>
                        <Col md={6}>
                          <strong>{selectedUser.restaurantInfo.name}</strong>
                          <p className="text-muted small mb-1">{selectedUser.restaurantInfo.address}</p>
                          <p className="text-muted small">Cuisine: {selectedUser.restaurantInfo.cuisineTypes?.join(', ')}</p>
                        </Col>
                        <Col md={6}>
                          <div className="d-flex align-items-center mb-1">
                            <Star className="text-warning me-1" size={14} fill="currentColor" />
                            <span>{selectedUser.restaurantInfo.rating?.toFixed(1)} rating</span>
                          </div>
                          <p className="text-muted small mb-0">
                            {selectedUser.restaurantInfo.totalOrders} orders • {formatPrice(selectedUser.restaurantInfo.totalRevenue)} revenue
                          </p>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </div>
              )}

              {selectedUser.recentOrders && selectedUser.recentOrders.length > 0 && (
                <div>
                  <h6>Recent Orders</h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Restaurant</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedUser.recentOrders.map((order, index) => (
                          <tr key={index}>
                            <td>#{order.id}</td>
                            <td>{order.restaurantName}</td>
                            <td>{formatPrice(order.totalAmount)}</td>
                            <td>
                              <Badge bg={order.status === 'DELIVERED' ? 'success' : order.status === 'PENDING' ? 'warning' : 'secondary'}>
                                {order.status}
                              </Badge>
                            </td>
                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {modalType === 'verify' && (
            <div className="text-center">
              <ShieldCheck className="text-success mb-3" size={48} />
              <h5>Verify User</h5>
              <p>Are you sure you want to verify <strong>{selectedUser.name}</strong>?</p>
              <p className="text-muted">This will mark the user as verified and may grant additional privileges.</p>
            </div>
          )}

          {modalType === 'suspend' && (
            <div className="text-center">
              <XCircle className="text-warning mb-3" size={48} />
              <h5>Suspend User</h5>
              <p>Are you sure you want to suspend <strong>{selectedUser.name}</strong>?</p>
              <p className="text-muted">The user will be unable to access their account until reactivated.</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          {modalType === 'verify' && (
            <Button variant="success" onClick={() => handleVerify(selectedUser.id)}>
              <ShieldCheck size={14} className="me-1" />
              Verify
            </Button>
          )}
          {modalType === 'suspend' && (
            <Button variant="warning" onClick={() => handleSuspend(selectedUser.id)}>
              <XCircle size={14} className="me-1" />
              Suspend
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    );
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading users...</span>
        </div>
        <p className="mt-3">Loading user data...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">User Management</h2>
          <p className="text-muted mb-0">Manage user accounts, verification, and permissions</p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={fetchUsers}>
            <RefreshCw size={14} className="me-1" />
            Refresh
          </Button>
          <Button variant="primary">
            <User size={14} className="me-1" />
            Add User
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" className="mb-4" dismissible onClose={() => setError(null)}>
          <AlertTriangle className="me-2" />
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <Search size={16} />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search users..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 0 })}
                />
              </InputGroup>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.role}
                onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 0 })}
              >
                <option value="">All Roles</option>
                <option value="CUSTOMER">Customer</option>
                <option value="RESTAURANT">Restaurant</option>
                <option value="ADMIN">Admin</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 0 })}
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="PENDING">Pending</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value, page: 0 })}
              >
                <option value="createdAt">Date Created</option>
                <option value="name">Name</option>
                <option value="totalOrders">Orders</option>
                <option value="totalSpent">Total Spent</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.size}
                onChange={(e) => setFilters({ ...filters, size: parseInt(e.target.value), page: 0 })}
              >
                <option value="10">10 per page</option>
                <option value="25">25 per page</option>
                <option value="50">50 per page</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Users className="text-primary mb-2" size={32} />
              <h4>{totalElements}</h4>
              <p className="text-muted mb-0">Total Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <CheckCircle className="text-success mb-2" size={32} />
              <h4>{users.filter(u => u.status === 'ACTIVE').length}</h4>
              <p className="text-muted mb-0">Active Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <ShieldCheck className="text-info mb-2" size={32} />
              <h4>{users.filter(u => u.isVerified).length}</h4>
              <p className="text-muted mb-0">Verified Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <XCircle className="text-danger mb-2" size={32} />
              <h4>{users.filter(u => u.status === 'SUSPENDED').length}</h4>
              <p className="text-muted mb-0">Suspended Users</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* User List */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Users ({totalElements})</h5>
            <div className="d-flex gap-2">
              <Button variant="outline-secondary" size="sm">
                <Download size={14} className="me-1" />
                Export
              </Button>
            </div>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {users.length === 0 ? (
            <div className="text-center py-5">
              <Users size={48} className="text-muted mb-3" />
              <h6 className="text-muted">No users found</h6>
              <p className="text-muted">Try adjusting your search criteria</p>
            </div>
          ) : (
            <div>
              {users.map(renderUserCard)}
            </div>
          )}
        </Card.Body>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card.Footer>
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                Showing {filters.page * filters.size + 1} to {Math.min((filters.page + 1) * filters.size, totalElements)} of {totalElements} users
              </small>
              <Pagination className="mb-0">
                <Pagination.First
                  disabled={filters.page === 0}
                  onClick={() => setFilters({ ...filters, page: 0 })}
                />
                <Pagination.Prev
                  disabled={filters.page === 0}
                  onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                />
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(0, Math.min(totalPages - 5, filters.page - 2)) + i;
                  if (pageNum >= totalPages) return null;
                  return (
                    <Pagination.Item
                      key={pageNum}
                      active={pageNum === filters.page}
                      onClick={() => setFilters({ ...filters, page: pageNum })}
                    >
                      {pageNum + 1}
                    </Pagination.Item>
                  );
                })}
                <Pagination.Next
                  disabled={filters.page === totalPages - 1}
                  onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                />
                <Pagination.Last
                  disabled={filters.page === totalPages - 1}
                  onClick={() => setFilters({ ...filters, page: totalPages - 1 })}
                />
              </Pagination>
            </div>
          </Card.Footer>
        )}
      </Card>

      {/* Modal */}
      {renderModal()}
    </Container>
  );
};

export default UserManagement;
