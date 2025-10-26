import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Modal, InputGroup, Pagination, Dropdown } from 'react-bootstrap';
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Trash2,
  Star,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Users,
  ShoppingBag,
  AlertTriangle,
  Download,
  RefreshCw,
  MoreVertical,
  FileText,
  Award,
  Clock,
  IndianRupee,
  Store
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/currencyUtils';
import { adminService, RestaurantForAdmin } from '../../services/adminService';

interface RestaurantFilters {
  page: number;
  size: number;
  search: string;
  status: string;
  sortBy: string;
  sortDirection: 'ASC' | 'DESC';
}

const RestaurantManagement: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<RestaurantForAdmin[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantForAdmin | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'approve' | 'reject'>('view');
  const [filters, setFilters] = useState<RestaurantFilters>({
    page: 0,
    size: 10,
    search: '',
    status: '',
    sortBy: 'createdAt',
    sortDirection: 'DESC'
  });
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      window.location.href = '/login';
      return;
    }

    fetchRestaurants();
  }, [isAuthenticated, user, filters]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await adminService.getAllRestaurants(filters);
      setRestaurants(response.restaurants);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (restaurantId: number, status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED') => {
    try {
      await adminService.updateRestaurantStatus(restaurantId, status);
      fetchRestaurants();
    } catch (err: any) {
      setError('Failed to update restaurant status');
    }
  };

  const handleApprove = async (restaurantId: number) => {
    try {
      await adminService.approveRestaurant(restaurantId);
      fetchRestaurants();
      setShowModal(false);
    } catch (err: any) {
      setError('Failed to approve restaurant');
    }
  };

  const handleReject = async (restaurantId: number) => {
    if (!rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      await adminService.rejectRestaurant(restaurantId, rejectionReason);
      fetchRestaurants();
      setShowModal(false);
      setRejectionReason('');
    } catch (err: any) {
      setError('Failed to reject restaurant');
    }
  };

  const handleDelete = async (restaurantId: number) => {
    if (!window.confirm('Are you sure you want to delete this restaurant? This action cannot be undone.')) {
      return;
    }

    try {
      await adminService.deleteRestaurant(restaurantId);
      fetchRestaurants();
    } catch (err: any) {
      setError('Failed to delete restaurant');
    }
  };

  const handleViewDetails = (restaurant: RestaurantForAdmin) => {
    setSelectedRestaurant(restaurant);
    setModalType('view');
    setShowModal(true);
  };

  const handleEdit = (restaurant: RestaurantForAdmin) => {
    setSelectedRestaurant(restaurant);
    setModalType('edit');
    setShowModal(true);
  };

  const handleApproveModal = (restaurant: RestaurantForAdmin) => {
    setSelectedRestaurant(restaurant);
    setModalType('approve');
    setShowModal(true);
  };

  const handleRejectModal = (restaurant: RestaurantForAdmin) => {
    setSelectedRestaurant(restaurant);
    setModalType('reject');
    setShowModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'PENDING': return 'warning';
      case 'SUSPENDED': return 'danger';
      case 'INACTIVE': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle size={14} />;
      case 'PENDING': return <Clock size={14} />;
      case 'SUSPENDED': return <XCircle size={14} />;
      default: return <AlertTriangle size={14} />;
    }
  };

  const renderStatusBadge = (status: string) => (
    <Badge bg={getStatusColor(status)} className="d-flex align-items-center">
      {getStatusIcon(status)}
      <span className="ms-1">{status}</span>
    </Badge>
  );

  const renderRestaurantCard = (restaurant: RestaurantForAdmin) => (
    <Card key={restaurant.id} className="mb-3">
      <Card.Body>
        <Row className="align-items-center">
          <Col md={4}>
            <div className="d-flex align-items-center">
              <div className="me-3">
                <h6 className="mb-1">{restaurant.name}</h6>
                <p className="text-muted small mb-1">
                  <MapPin size={12} className="me-1" />
                  {restaurant.address}
                </p>
                <p className="text-muted small mb-0">
                  <Mail size={12} className="me-1" />
                  {restaurant.email}
                </p>
              </div>
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-1">
                <Star className="text-warning me-1" size={14} fill="currentColor" />
                <span className="fw-bold">{restaurant.rating.toFixed(1)}</span>
              </div>
              <small className="text-muted">{restaurant.totalOrders} orders</small>
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              {renderStatusBadge(restaurant.status)}
            </div>
          </Col>
          <Col md={2}>
            <div className="text-center">
              <div className="fw-bold">{formatPrice(restaurant.totalRevenue)}</div>
              <small className="text-muted">Revenue</small>
            </div>
          </Col>
          <Col md={2}>
            <div className="d-flex gap-1 justify-content-end">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => handleViewDetails(restaurant)}
              >
                <Eye size={14} />
              </Button>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => handleEdit(restaurant)}
              >
                <Edit size={14} />
              </Button>
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" size="sm" id={`dropdown-${restaurant.id}`}>
                  <MoreVertical size={14} />
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  {restaurant.status === 'PENDING' && (
                    <>
                      <Dropdown.Item onClick={() => handleApproveModal(restaurant)}>
                        <CheckCircle size={14} className="me-2 text-success" />
                        Approve
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => handleRejectModal(restaurant)}>
                        <XCircle size={14} className="me-2 text-danger" />
                        Reject
                      </Dropdown.Item>
                    </>
                  )}
                  {restaurant.status === 'ACTIVE' && (
                    <Dropdown.Item onClick={() => handleStatusUpdate(restaurant.id, 'SUSPENDED')}>
                      <XCircle size={14} className="me-2 text-warning" />
                      Suspend
                    </Dropdown.Item>
                  )}
                  {restaurant.status === 'SUSPENDED' && (
                    <Dropdown.Item onClick={() => handleStatusUpdate(restaurant.id, 'ACTIVE')}>
                      <CheckCircle size={14} className="me-2 text-success" />
                      Activate
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item
                    onClick={() => handleDelete(restaurant.id)}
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
    if (!selectedRestaurant) return null;

    return (
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'view' && 'Restaurant Details'}
            {modalType === 'edit' && 'Edit Restaurant'}
            {modalType === 'approve' && 'Approve Restaurant'}
            {modalType === 'reject' && 'Reject Restaurant'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalType === 'view' && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <h5>{selectedRestaurant.name}</h5>
                  <p className="text-muted">{selectedRestaurant.address}</p>
                  <div className="d-flex align-items-center mb-2">
                    <Star className="text-warning me-1" size={16} fill="currentColor" />
                    <span>{selectedRestaurant.rating.toFixed(1)} rating</span>
                  </div>
                  {renderStatusBadge(selectedRestaurant.status)}
                </Col>
                <Col md={6}>
                  <div className="mb-2">
                    <Mail size={14} className="me-2" />
                    {selectedRestaurant.email}
                  </div>
                  <div className="mb-2">
                    <Phone size={14} className="me-2" />
                    {selectedRestaurant.phone}
                  </div>
                  <div className="mb-2">
                    <Calendar size={14} className="me-2" />
                    Joined {new Date(selectedRestaurant.createdAt).toLocaleDateString()}
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Card className="text-center">
                    <Card.Body>
                      <ShoppingBag className="text-primary mb-2" size={24} />
                      <h6>{selectedRestaurant.totalOrders}</h6>
                      <small className="text-muted">Total Orders</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={4}>
                  <Card className="text-center">
                    <Card.Body>
                      <IndianRupee className="text-success mb-2" size={24} />
                      <h6>{formatPrice(selectedRestaurant.totalRevenue)}</h6>
                      <small className="text-muted">Total Revenue</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={4}>
                  <Card className="text-center">
                    <Card.Body>
                      <Users className="text-info mb-2" size={24} />
                      <h6>{selectedRestaurant.isVerified ? 'Verified' : 'Unverified'}</h6>
                      <small className="text-muted">Verification Status</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <div className="mb-3">
                <h6>Cuisine Types</h6>
                <div className="d-flex flex-wrap gap-2">
                  {selectedRestaurant.cuisineTypes.map((cuisine, index) => (
                    <Badge key={index} bg="light" text="dark">
                      {cuisine}
                    </Badge>
                  ))}
                </div>
              </div>

              {selectedRestaurant.documents && selectedRestaurant.documents.length > 0 && (
                <div>
                  <h6>Documents</h6>
                  <div className="list-group">
                    {selectedRestaurant.documents.map((doc, index) => (
                      <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          <FileText className="me-2" size={16} />
                          <span>{doc.type}</span>
                        </div>
                        <Badge bg={doc.status === 'APPROVED' ? 'success' : doc.status === 'PENDING' ? 'warning' : 'danger'}>
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {modalType === 'approve' && (
            <div className="text-center">
              <CheckCircle className="text-success mb-3" size={48} />
              <h5>Approve Restaurant</h5>
              <p>Are you sure you want to approve <strong>{selectedRestaurant.name}</strong>?</p>
              <p className="text-muted">This will activate their account and allow them to start accepting orders.</p>
            </div>
          )}

          {modalType === 'reject' && (
            <div>
              <XCircle className="text-danger mb-3" size={48} />
              <h5>Reject Restaurant</h5>
              <p>Please provide a reason for rejecting <strong>{selectedRestaurant.name}</strong>:</p>
              <Form.Group>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Enter rejection reason..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          {modalType === 'approve' && (
            <Button variant="success" onClick={() => handleApprove(selectedRestaurant.id)}>
              <CheckCircle size={14} className="me-1" />
              Approve
            </Button>
          )}
          {modalType === 'reject' && (
            <Button variant="danger" onClick={() => handleReject(selectedRestaurant.id)}>
              <XCircle size={14} className="me-1" />
              Reject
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
          <span className="visually-hidden">Loading restaurants...</span>
        </div>
        <p className="mt-3">Loading restaurant data...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Restaurant Management</h2>
          <p className="text-muted mb-0">Manage restaurant accounts, approvals, and performance</p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={fetchRestaurants}>
            <RefreshCw size={14} className="me-1" />
            Refresh
          </Button>
          <Button variant="primary">
            <Plus size={14} className="me-1" />
            Add Restaurant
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
                  placeholder="Search restaurants..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 0 })}
                />
              </InputGroup>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 0 })}
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="INACTIVE">Inactive</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value, page: 0 })}
              >
                <option value="createdAt">Date Created</option>
                <option value="name">Name</option>
                <option value="rating">Rating</option>
                <option value="totalOrders">Orders</option>
                <option value="totalRevenue">Revenue</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select
                value={filters.sortDirection}
                onChange={(e) => setFilters({ ...filters, sortDirection: e.target.value as 'ASC' | 'DESC', page: 0 })}
              >
                <option value="DESC">Descending</option>
                <option value="ASC">Ascending</option>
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
              <Store className="text-primary mb-2" size={32} />
              <h4>{totalElements}</h4>
              <p className="text-muted mb-0">Total Restaurants</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Clock className="text-warning mb-2" size={32} />
              <h4>{restaurants.filter(r => r.status === 'PENDING').length}</h4>
              <p className="text-muted mb-0">Pending Approval</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <CheckCircle className="text-success mb-2" size={32} />
              <h4>{restaurants.filter(r => r.status === 'ACTIVE').length}</h4>
              <p className="text-muted mb-0">Active Restaurants</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Award className="text-info mb-2" size={32} />
              <h4>{restaurants.filter(r => r.isVerified).length}</h4>
              <p className="text-muted mb-0">Verified Restaurants</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Restaurant List */}
      <Card>
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Restaurants ({totalElements})</h5>
            <div className="d-flex gap-2">
              <Button variant="outline-secondary" size="sm">
                <Download size={14} className="me-1" />
                Export
              </Button>
            </div>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {restaurants.length === 0 ? (
            <div className="text-center py-5">
              <Store size={48} className="text-muted mb-3" />
              <h6 className="text-muted">No restaurants found</h6>
              <p className="text-muted">Try adjusting your search criteria</p>
            </div>
          ) : (
            <div>
              {restaurants.map(renderRestaurantCard)}
            </div>
          )}
        </Card.Body>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card.Footer>
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                Showing {filters.page * filters.size + 1} to {Math.min((filters.page + 1) * filters.size, totalElements)} of {totalElements} restaurants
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

export default RestaurantManagement;
