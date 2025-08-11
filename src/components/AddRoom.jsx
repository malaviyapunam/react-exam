import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, Alert, Container, Row, Col } from 'react-bootstrap';
import { addRoom, fetchRooms } from '../redux/actions/roomActions';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase/config';
import './AddRoom.css'; // Custom styles

const AddRoom = () => {
  const [name, setName] = useState('');
  const [type, setType] = useState('standard');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState(1);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [amenities, setAmenities] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    if (!name || !type || !price || !description) {
      setLoading(false);
      return setError('Please fill in all required fields');
    }

    try {
      const roomData = {
        name,
        type,
        price: Number(price),
        capacity: Number(capacity),
        description,
        amenities: amenities.split(',').map(item => item.trim()).filter(item => item),
        isAvailable: true,
        createdAt: new Date()
      };

      if (image) {
        const storageRef = ref(storage, `rooms/${Date.now()}_${image.name}`);
        await uploadBytes(storageRef, image);
        const imageUrl = await getDownloadURL(storageRef);
        roomData.imageUrl = imageUrl;
      }

      await dispatch(addRoom(roomData));
      setSuccess(true);
      setName('');
      setType('standard');
      setPrice('');
      setCapacity(1);
      setDescription('');
      setImage(null);
      setAmenities('');
      await dispatch(fetchRooms());

      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.message || 'Failed to add room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="add-room-card shadow-lg border-0">
            <Card.Body>
              <h2 className="text-center mb-4 add-room-title">
                <i className="fas fa-plus-circle me-2"></i> Add New Room
              </h2>

              {error && <Alert variant="danger" className="fade-in">{error}</Alert>}
              {success && <Alert variant="success" className="fade-in">Room added successfully!</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Room Name*</Form.Label>
                      <Form.Control 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="form-control-custom"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Room Type*</Form.Label>
                      <Form.Select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="form-control-custom"
                        required
                      >
                        <option value="standard">Standard</option>
                        <option value="deluxe">Deluxe</option>
                        <option value="suite">Suite</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price per Night ($)*</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="form-control-custom"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Capacity (persons)*</Form.Label>
                      <Form.Control
                        type="number"
                        min="1"
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                        className="form-control-custom"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Description*</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="form-control-custom"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Amenities (comma-separated)</Form.Label>
                  <Form.Control
                    type="text"
                    value={amenities}
                    onChange={(e) => setAmenities(e.target.value)}
                    placeholder="WiFi, TV, Air Conditioning..."
                    className="form-control-custom"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Room Image</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="form-control-custom"
                  />
                  <Form.Text className="text-muted">
                    Upload an image of the room (optional)
                  </Form.Text>
                </Form.Group>

                <div className="d-grid gap-2">
                  <Button
                    className="btn-gradient"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "Adding Room..." : "Add Room"}
                  </Button>

                  <Button
                    variant="outline-secondary"
                    onClick={() => navigate('/')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AddRoom;
