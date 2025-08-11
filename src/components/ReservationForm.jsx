import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { fetchRoomDetails } from '../redux/actions/roomActions';
import { makeReservation } from '../redux/actions/reservationActions';

const ReservationForm = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { selectedRoom, loading: roomLoading, error: roomError } = useSelector(state => state.rooms);
  const { loading: reservationLoading, error: reservationError } = useSelector(state => state.reservations);
  const { user } = useSelector(state => state.auth);
  
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState('');
  
  // Get today's date in YYYY-MM-DD format for min date validation
  const today = new Date().toISOString().split('T')[0];
  
  useEffect(() => {
    dispatch(fetchRoomDetails(roomId));
  }, [dispatch, roomId]);
  
  const calculateTotalPrice = () => {
    if (!selectedRoom || !checkInDate || !checkOutDate) return 0;
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    return nights > 0 ? nights * selectedRoom.price : 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate dates
    if (!checkInDate || !checkOutDate) {
      return setError('Please select check-in and check-out dates');
    }
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkOut <= checkIn) {
      return setError('Check-out date must be after check-in date');
    }
    
    // Validate guests
    if (guests < 1 || guests > selectedRoom.capacity) {
      return setError(`Number of guests must be between 1 and ${selectedRoom.capacity}`);
    }
    
    try {
      const reservationData = {
        userId: user.uid,
        roomId,
        checkInDate,
        checkOutDate,
        guests,
        specialRequests,
        totalPrice: calculateTotalPrice(),
        userName: user.displayName || user.email,
        roomName: selectedRoom.name,
        roomType: selectedRoom.type,
        roomPrice: selectedRoom.price
      };
      
      await dispatch(makeReservation(reservationData));
      navigate('/reservations');
    } catch (err) {
      setError(err.message || 'Failed to make reservation');
    }
  };
  
  if (roomLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }
  
  if (roomError || !selectedRoom) {
    return (
      <Container>
        <Alert variant="danger">
          {roomError || 'Room not found'}
        </Alert>
        <Button onClick={() => navigate('/')} variant="primary">
          Back to Rooms
        </Button>
      </Container>
    );
  }
  
  return (
    <Container>
      <h2 className="mb-4">Book a Room</h2>
      
      <Row>
        <Col md={8}>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <h4 className="mb-3">Reservation Details</h4>
              
              {(error || reservationError) && (
                <Alert variant="danger">
                  {error || reservationError}
                </Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group controlId="checkInDate">
                      <Form.Label>Check-in Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        min={today}
                        required
                      />
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group controlId="checkOutDate">
                      <Form.Label>Check-out Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        min={checkInDate || today}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3" controlId="guests">
                  <Form.Label>Number of Guests</Form.Label>
                  <Form.Control
                    type="number"
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    min="1"
                    max={selectedRoom.capacity}
                    required
                  />
                  <Form.Text className="text-muted">
                    Maximum capacity: {selectedRoom.capacity} {selectedRoom.capacity > 1 ? 'persons' : 'person'}
                  </Form.Text>
                </Form.Group>
                
                <Form.Group className="mb-4" controlId="specialRequests">
                  <Form.Label>Special Requests (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Any special requests or preferences?"
                  />
                </Form.Group>
                
                <div className="d-grid">
                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="lg"
                    disabled={reservationLoading}
                  >
                    {reservationLoading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        Processing...
                      </>
                    ) : (
                      'Confirm Booking'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <h4 className="mb-3">Booking Summary</h4>
              
              <div className="d-flex align-items-center mb-3">
                <div 
                  className="bg-light rounded me-3 d-flex align-items-center justify-content-center" 
                  style={{ width: '60px', height: '60px' }}
                >
                  <i className="fas fa-bed fa-2x text-primary"></i>
                </div>
                <div>
                  <h5 className="mb-0">{selectedRoom.name}</h5>
                  <p className="text-muted mb-0">{selectedRoom.type} Room</p>
                </div>
              </div>
              
              <hr />
              
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Room Price:</span>
                  <span>${selectedRoom.price}/night</span>
                </div>
                
                {checkInDate && checkOutDate && (
                  <div className="d-flex justify-content-between mb-2">
                    <span>Duration:</span>
                    <span>
                      {Math.max(
                        Math.ceil(
                          (new Date(checkOutDate) - new Date(checkInDate)) / 
                          (1000 * 60 * 60 * 24)
                        ), 
                        0
                      )} nights
                    </span>
                  </div>
                )}
              </div>
              
              <hr />
              
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Total Price:</h5>
                <h4 className="text-primary mb-0">${calculateTotalPrice()}</h4>
              </div>
              
              <Alert variant="info" className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Your reservation will be confirmed immediately after booking.
              </Alert>
            </Card.Body>
          </Card>
          
          <Button 
            variant="outline-secondary" 
            className="w-100"
            onClick={() => navigate(`/rooms/${roomId}`)}
          >
            <i className="fas fa-arrow-left me-2"></i>
            Back to Room Details
          </Button>
        </Col>
      </Row>
    </Container>
  );
};

export default ReservationForm;