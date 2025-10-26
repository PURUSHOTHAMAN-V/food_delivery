import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Modal, Spinner } from 'react-bootstrap';
import {
  Store,
  MapPin,
  Phone,
  Mail,
  Clock,
  DollarSign,
  IndianRupee,
  Save,
  X,
  Plus,
  Edit,
  ArrowLeft,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { restaurantService, RestaurantRequest, RestaurantResponse } from '../../services/restaurantService';

interface Cuisine {
  id: number;
  name: string;
  description: string;
  imageUrl?: string;
}

const RestaurantProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [restaurant, setRestaurant] = useState<RestaurantResponse | null>(null);

  const [formData, setFormData] = useState<RestaurantRequest>({
    name: '',
    description: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    email: '',
    phoneNumber: '',
    deliveryFee: 0,
    minOrderAmount: 0,
    estimatedDeliveryTime: 30,
    openingTime: '09:00',
    closingTime: '22:00',
    imageUrl: '',
    coverImageUrl: '',
    latitude: 0,
    longitude: 0,
    isOpen: true,
    isFeatured: false,
    isActive: true,
    cuisineIds: []
  });

  const [showImageModal, setShowImageModal] = useState(false);
  const [imageType, setImageType] = useState<'logo' | 'cover'>('logo');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    loadCuisines();
    if (isEditing && id) {
      loadRestaurant(parseInt(id));
    }
  }, [id, isEditing]);

  const loadCuisines = async () => {
    try {
      const cuisinesData = await restaurantService.getCuisines();
      setCuisines(cuisinesData);
    } catch (error) {
      console.error('Failed to load cuisines:', error);
    }
  };

  const loadRestaurant = async (restaurantId: number) => {
    try {
      setLoading(true);
      // For editing, we need to get the restaurant data
      // Since getMyRestaurants returns all owner's restaurants, we'll find the one with matching ID
      const myRestaurants = await restaurantService.getMyRestaurants();
      const restaurantData = myRestaurants.find(r => r.id === restaurantId);

      if (!restaurantData) {
        setError('Restaurant not found or you do not have permission to edit it.');
        return;
      }

      setRestaurant(restaurantData);

      // Populate form with existing data
      setFormData({
        name: restaurantData.name,
        description: restaurantData.description,
        address: restaurantData.address,
        city: restaurantData.city || '',
        state: restaurantData.state || '',
        postalCode: restaurantData.postalCode || '',
        email: restaurantData.email,
        phoneNumber: restaurantData.phoneNumber,
        deliveryFee: restaurantData.deliveryFee,
        minOrderAmount: restaurantData.minOrderAmount,
        estimatedDeliveryTime: restaurantData.estimatedDeliveryTime,
        openingTime: restaurantData.openingTime,
        closingTime: restaurantData.closingTime,
        imageUrl: restaurantData.imageUrl || '',
        coverImageUrl: restaurantData.coverImageUrl || '',
        latitude: restaurantData.latitude,
        longitude: restaurantData.longitude,
        isOpen: restaurantData.isOpen,
        isFeatured: restaurantData.isFeatured,
        isActive: restaurantData.isActive,
        cuisineIds: restaurantData.cuisines.map(c => c.id)
      });
    } catch (error) {
      console.error('Failed to load restaurant:', error);
      setError('Failed to load restaurant data.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleCuisineChange = (cuisineId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      cuisineIds: checked
        ? [...prev.cuisineIds, cuisineId]
        : prev.cuisineIds.filter(id => id !== cuisineId)
    }));
  };

  const handleImageUpload = (type: 'logo' | 'cover') => {
    setImageType(type);
    setImageUrl(type === 'logo' ? (formData.imageUrl || '') : (formData.coverImageUrl || ''));
    setShowImageModal(true);
  };

  const handleImageSave = () => {
    if (imageType === 'logo') {
      setFormData(prev => ({ ...prev, imageUrl: imageUrl }));
    } else {
      setFormData(prev => ({ ...prev, coverImageUrl: imageUrl }));
    }
    setShowImageModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.name.trim()) {
      setError('Restaurant name is required.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Description is required.');
      return;
    }
    if (!formData.address.trim()) {
      setError('Street address is required.');
      return;
    }
    if (!formData.city.trim()) {
      setError('City is required.');
      return;
    }
    if (!formData.state.trim()) {
      setError('State is required.');
      return;
    }
    if (!formData.email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!formData.phoneNumber.trim()) {
      setError('Phone number is required.');
      return;
    }
    if (formData.cuisineIds.length === 0) {
      setError('Please select at least one cuisine type.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      let result: RestaurantResponse;

      if (isEditing && id) {
        result = await restaurantService.updateRestaurant(parseInt(id), formData);
        setSuccess('Restaurant updated successfully!');
      } else {
        result = await restaurantService.createRestaurant(formData);
        setSuccess('Restaurant created successfully!');
      }

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/restaurant/dashboard');
      }, 2000);

    } catch (error: any) {
      console.error('Failed to save restaurant:', error);
      setError(error.message || 'Failed to save restaurant. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'RESTAURANT_OWNER') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h5>Access Denied</h5>
          <p>You need to be logged in as a restaurant owner to manage restaurants.</p>
          <Button variant="primary" onClick={() => navigate('/login')}>
            Login as Restaurant Owner
          </Button>
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-5 d-flex justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading restaurant data...</p>
        </div>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center mb-3">
              <Button
                variant="outline-secondary"
                size="sm"
                className="me-3"
                onClick={() => navigate('/restaurant/dashboard')}
              >
                <ArrowLeft size={16} />
              </Button>
              <div>
                <h1 className="fw-bold mb-1">
                  {isEditing ? 'Edit Restaurant' : 'Create Restaurant'}
                </h1>
                <p className="text-muted mb-0">
                  {isEditing ? 'Update your restaurant information' : 'Set up your restaurant profile to start accepting orders'}
                </p>
              </div>
            </div>
          </Col>
        </Row>

        {/* Alerts */}
        {error && (
          <Row className="mb-3">
            <Col>
              <Alert variant="danger" dismissible onClose={() => setError(null)}>
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        {success && (
          <Row className="mb-3">
            <Col>
              <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
                {success}
              </Alert>
            </Col>
          </Row>
        )}

        <Form onSubmit={handleSubmit}>
          <Row>
            {/* Basic Information */}
            <Col lg={8}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <Store size={20} className="me-2" />
                    Basic Information
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Restaurant Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter restaurant name"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email *</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="restaurant@example.com"
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Description *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe your restaurant, specialties, atmosphere..."
                      required
                    />
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Address *</Form.Label>
                        <Form.Control
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Street address"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>City *</Form.Label>
                        <Form.Control
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="City"
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>State *</Form.Label>
                        <Form.Control
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          placeholder="State"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Postal Code</Form.Label>
                        <Form.Control
                          type="text"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          placeholder="12345"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number *</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          placeholder="+1 (555) 123-4567"
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Opening Time</Form.Label>
                        <Form.Control
                          type="time"
                          name="openingTime"
                          value={formData.openingTime}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Closing Time</Form.Label>
                        <Form.Control
                          type="time"
                          name="closingTime"
                          value={formData.closingTime}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Images */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <ImageIcon size={20} className="me-2" />
                    Images
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Logo Image URL</Form.Label>
                        <div className="d-flex gap-2">
                          <Form.Control
                            type="url"
                            name="imageUrl"
                            value={formData.imageUrl}
                            onChange={handleInputChange}
                            placeholder="https://example.com/logo.jpg"
                          />
                          <Button
                            variant="outline-secondary"
                            onClick={() => handleImageUpload('logo')}
                          >
                            <Upload size={16} />
                          </Button>
                        </div>
                        {formData.imageUrl && (
                          <div className="mt-2">
                            <img
                              src={formData.imageUrl}
                              alt="Logo preview"
                              style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'cover' }}
                              className="border rounded"
                            />
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Cover Image URL</Form.Label>
                        <div className="d-flex gap-2">
                          <Form.Control
                            type="url"
                            name="coverImageUrl"
                            value={formData.coverImageUrl}
                            onChange={handleInputChange}
                            placeholder="https://example.com/cover.jpg"
                          />
                          <Button
                            variant="outline-secondary"
                            onClick={() => handleImageUpload('cover')}
                          >
                            <Upload size={16} />
                          </Button>
                        </div>
                        {formData.coverImageUrl && (
                          <div className="mt-2">
                            <img
                              src={formData.coverImageUrl}
                              alt="Cover preview"
                              style={{ maxWidth: '200px', maxHeight: '100px', objectFit: 'cover' }}
                              className="border rounded"
                            />
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Cuisines */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Cuisine Types *</h5>
                  <small className="text-muted">Select all cuisines that apply to your restaurant</small>
                </Card.Header>
                <Card.Body>
                  <Row>
                    {cuisines.map(cuisine => (
                      <Col md={4} key={cuisine.id} className="mb-2">
                        <Form.Check
                          type="checkbox"
                          id={`cuisine-${cuisine.id}`}
                          label={cuisine.name}
                          checked={formData.cuisineIds.includes(cuisine.id)}
                          onChange={(e) => handleCuisineChange(cuisine.id, e.target.checked)}
                        />
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>
            </Col>

            {/* Settings & Pricing */}
            <Col lg={4}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <IndianRupee size={20} className="me-2" />
                    Pricing & Delivery
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Delivery Fee (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      name="deliveryFee"
                      value={formData.deliveryFee}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="49.00"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Minimum Order Amount (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      name="minOrderAmount"
                      value={formData.minOrderAmount}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="500.00"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Estimated Delivery Time (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      name="estimatedDeliveryTime"
                      value={formData.estimatedDeliveryTime}
                      onChange={handleInputChange}
                      min="1"
                      placeholder="30"
                    />
                  </Form.Group>
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      id="isOpen"
                      name="isOpen"
                      label="Restaurant is currently open"
                      checked={formData.isOpen}
                      onChange={handleInputChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      id="isActive"
                      name="isActive"
                      label="Restaurant is active"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      id="isFeatured"
                      name="isFeatured"
                      label="Featured restaurant"
                      checked={formData.isFeatured}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Card.Body>
              </Card>

              {/* Action Buttons */}
              <Card>
                <Card.Body>
                  <div className="d-grid gap-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          {isEditing ? 'Updating...' : 'Creating...'}
                        </>
                      ) : (
                        <>
                          <Save size={20} className="me-2" />
                          {isEditing ? 'Update Restaurant' : 'Create Restaurant'}
                        </>
                      )}
                    </Button>

                    <Button
                      variant="outline-secondary"
                      onClick={() => navigate('/restaurant/dashboard')}
                      disabled={saving}
                    >
                      <X size={20} className="me-2" />
                      Cancel
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Form>
      </Container>

      {/* Image Upload Modal */}
      <Modal show={showImageModal} onHide={() => setShowImageModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {imageType === 'logo' ? 'Upload Logo Image' : 'Upload Cover Image'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Image URL</Form.Label>
            <Form.Control
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </Form.Group>
          {imageUrl && (
            <div className="mt-3 text-center">
              <img
                src={imageUrl}
                alt="Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: imageType === 'logo' ? '200px' : '150px',
                  objectFit: 'cover'
                }}
                className="border rounded"
              />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowImageModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleImageSave}>
            Save Image
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RestaurantProfile;
