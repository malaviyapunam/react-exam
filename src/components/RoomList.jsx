import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { fetchRooms, filterRoomsByType, filterRoomsByAvailability, sortRoomsByPrice } from '../redux/actions/roomActions';

const RoomList = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error } = useSelector(state => state.rooms);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    dispatch(fetchRooms());
  }, [dispatch]);

  const handleTypeFilter = (e) => {
    setFilterType(e.target.value);
    dispatch(filterRoomsByType(e.target.value));
  };

  const handleAvailabilityFilter = (e) => {
    setFilterAvailability(e.target.value);
    dispatch(filterRoomsByAvailability(e.target.value));
  };

  const handleSort = (e) => {
    setSortOrder(e.target.value);
    dispatch(sortRoomsByPrice(e.target.value));
  };

  const filteredRooms = rooms.filter(room => {
    return room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           room.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
           room.description.toLowerCase().includes(searchTerm.toLowerCase());
  });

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
      </Container>
    );
  }

  return (
    <Container>
      <h2 className="mb-4">Available Rooms</h2>
      
      <Row className="mb-4">
        <Col md={4} className="mb-3 mb-md-0">
          <InputGroup>
            <InputGroup.Text>
              <i className="fas fa-search"></i>
            </InputGroup.Text>
            <Form.Control
              placeholder="Search rooms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        
        <Col md={8}>
          <Row>
            <Col md={4} className="mb-2 mb-md-0">
              <Form.Select 
                value={filterType} 
                onChange={handleTypeFilter}
                aria-label="Filter by room type"
              >
                <option value="all">All Room Types</option>
                <option value="standard">Standard</option>
                <option value="deluxe">Deluxe</option>
                <option value="suite">Suite</option>
              </Form.Select>
            </Col>
            
            <Col md={4} className="mb-2 mb-md-0">
              <Form.Select 
                value={filterAvailability} 
                onChange={handleAvailabilityFilter}
                aria-label="Filter by availability"
              >
                <option value="all">All Rooms</option>
                <option value="available">Available Only</option>
                <option value="unavailable">Unavailable Only</option>
              </Form.Select>
            </Col>
            
            <Col md={4}>
              <Form.Select 
                value={sortOrder} 
                onChange={handleSort}
                aria-label="Sort by price"
              >
                <option value="asc">Price: Low to High</option>
                <option value="desc">Price: High to Low</option>
              </Form.Select>
            </Col>
          </Row>
        </Col>
      </Row>
      
      {filteredRooms.length === 0 ? (
        <Alert variant="info">
          No rooms found matching your criteria.
        </Alert>
      ) : (
        <Row>
          {filteredRooms.map(room => (
            <Col key={room.id} md={4} className="mb-4">
              <Card className="h-100 shadow-sm">
                {room.imageUrl ? (
                  <Card.Img variant="top" src={room.imageUrl} alt={room.name} style={{ height: '200px', objectFit: 'cover' }} />
                ) : (
                  <div className="bg-light text-center py-5" style={{ height: '200px' }}>
                    <i className="fas fa-bed fa-3x text-secondary"></i>
                  </div>
                )}
                
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title>{room.name}</Card.Title>
                    <span className={`badge ${room.isAvailable ? 'bg-success' : 'bg-danger'}`}>
                      {room.isAvailable ? 'Available' : 'Booked'}
                    </span>
                  </div>
                  
                  <Card.Subtitle className="mb-2 text-muted">{room.type}</Card.Subtitle>
                  
                  <Card.Text className="mb-2">
                    {room.description.length > 100 
                      ? `${room.description.substring(0, 100)}...` 
                      : room.description}
                  </Card.Text>
                  
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-bold text-primary">${room.price}/night</span>
                      <span><i className="fas fa-user-friends"></i> {room.capacity} {room.capacity > 1 ? 'persons' : 'person'}</span>
                    </div>
                    
                    <div className="d-grid gap-2">
                      <Button 
                        as={Link} 
                        to={`/rooms/${room.id}`} 
                        variant="outline-primary"
                      >
                        View Details
                      </Button>
                      
                      {room.isAvailable && (
                        <Button 
                          as={Link} 
                          to={`/reserve/${room.id}`} 
                          variant="primary"
                          disabled={!room.isAvailable}
                        >
                          Book Now
                        </Button>
                      )}
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default RoomList;