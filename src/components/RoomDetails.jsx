import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, ListGroup } from 'react-bootstrap';
import { fetchRoomDetails } from '../redux/actions/roomActions';

const RoomDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedRoom, loading, error } = useSelector(state => state.rooms);
  const { isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    dispatch(fetchRoomDetails(id));
  }, [dispatch, id]);

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate(`/reserve/${id}`);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert variant="danger">
          Error: {error}
        </Alert>
        <Button as={Link} to="/" variant="primary">
          Back to Rooms
        </Button>
      </Container>
    );
  }

  if (!selectedRoom) {
    return (
      <Container>
        <Alert variant="info">
          Room not found.
        </Alert>
        <Button as={Link} to="/" variant="primary">
          Back to Rooms
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Button as={Link} to="/" variant="outline-primary" className="mb-4">
        <i className="fas fa-arrow-left me-2"></i>
        Back to Rooms
      </Button>
      
      <Card className="shadow-sm">
        <Row className="g-0">
          <Col md={6}>
            {selectedRoom.imageUrl ? (
              <img 
                src={selectedRoom.imageUrl} 
                alt={selectedRoom.name} 
                className="img-fluid rounded-start" 
                style={{ height: '100%', objectFit: 'cover' }} 
              />
            ) : (
              <div className="bg-light text-center py-5" style={{ height: '100%' }}>
                <i className="fas fa-bed fa-5x text-secondary"></i>
              </div>
            )}
          </Col>
          
          <Col md={6}>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <Card.Title className="fs-2">{selectedRoom.name}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">{selectedRoom.type} Room</Card.Subtitle>
                </div>
                <Badge 
                  bg={selectedRoom.isAvailable ? 'success' : 'danger'}
                  className="fs-6 py-2"
                >
                  {selectedRoom.isAvailable ? 'Available' : 'Booked'}
                </Badge>
              </div>
              
              <Card.Text className="mb-4">
                {selectedRoom.description}
              </Card.Text>
              
              <Row className="mb-4">
                <Col xs={6} md={4} className="mb-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-money-bill-wave text-primary me-2 fa-fw"></i>
                    <div>
                      <small className="text-muted d-block">Price</small>
                      <span className="fw-bold">${selectedRoom.price}/night</span>
                    </div>
                  </div>
                </Col>
                
                <Col xs={6} md={4} className="mb-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-user-friends text-primary me-2 fa-fw"></i>
                    <div>
                      <small className="text-muted d-block">Capacity</small>
                      <span className="fw-bold">{selectedRoom.capacity} {selectedRoom.capacity > 1 ? 'persons' : 'person'}</span>
                    </div>
                  </div>
                </Col>
                
                <Col xs={6} md={4} className="mb-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-ruler-combined text-primary me-2 fa-fw"></i>
                    <div>
                      <small className="text-muted d-block">Size</small>
                      <span className="fw-bold">{selectedRoom.size || '30'} m²</span>
                    </div>
                  </div>
                </Col>
              </Row>
              
              <h5 className="mb-3">Amenities</h5>
              <ListGroup variant="flush" className="mb-4">
                {selectedRoom.amenities ? (
                  selectedRoom.amenities.map((amenity, index) => (
                    <ListGroup.Item key={index} className="px-0 py-2 border-0">
                      <i className="fas fa-check text-success me-2"></i>
                      {amenity}
                    </ListGroup.Item>
                  ))
                ) : (
                  <>
                    <ListGroup.Item className="px-0 py-2 border-0">
                      <i className="fas fa-check text-success me-2"></i>
                      Free Wi-Fi
                    </ListGroup.Item>
                    <ListGroup.Item className="px-0 py-2 border-0">
                      <i className="fas fa-check text-success me-2"></i>
                      Air Conditioning
                    </ListGroup.Item>
                    <ListGroup.Item className="px-0 py-2 border-0">
                      <i className="fas fa-check text-success me-2"></i>
                      Flat-screen TV
                    </ListGroup.Item>
                    <ListGroup.Item className="px-0 py-2 border-0">
                      <i className="fas fa-check text-success me-2"></i>
                      Private Bathroom
                    </ListGroup.Item>
                  </>
                )}
              </ListGroup>
              
              <div className="d-grid">
                <Button 
                  onClick={handleBookNow} 
                  variant="primary" 
                  size="lg"
                  disabled={!selectedRoom.isAvailable}
                >
                  {selectedRoom.isAvailable ? 'Book Now' : 'Not Available'}
                </Button>
              </div>
            </Card.Body>
          </Col>
        </Row>
      </Card>
    </Container>
  );
};

export default RoomDetails;