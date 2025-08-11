import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { fetchReservations, updateReservation, cancelReservation } from '../redux/actions/reservationActions';

const ReservationList = () => {
  const dispatch = useDispatch();
  const { reservations, loading, error } = useSelector(state => state.reservations);
  const { user } = useSelector(state => state.auth);
  
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Get today's date in YYYY-MM-DD format for min date validation
  const today = new Date().toISOString().split('T')[0];
  
  useEffect(() => {
    if (user) {
      dispatch(fetchReservations(user.uid));
    }
  }, [dispatch, user]);
  
  const handleCancelReservation = async () => {
    try {
      await dispatch(cancelReservation(selectedReservation.id, selectedReservation.roomId));
      setShowCancelModal(false);
    } catch (error) {
      console.error('Error cancelling reservation:', error);
    }
  };
  
  const handleUpdateReservation = async (e) => {
    e.preventDefault();
    
    try {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalPrice = nights * selectedReservation.roomPrice;
      
      await dispatch(updateReservation(selectedReservation.id, {
        checkInDate,
        checkOutDate,
        guests,
        specialRequests,
        totalPrice
      }));
      
      setShowUpdateModal(false);
    } catch (error) {
      console.error('Error updating reservation:', error);
    }
  };
  
  const openUpdateModal = (reservation) => {
    setSelectedReservation(reservation);
    setCheckInDate(reservation.checkInDate);
    setCheckOutDate(reservation.checkOutDate);
    setGuests(reservation.guests);
    setSpecialRequests(reservation.specialRequests || '');
    setShowUpdateModal(true);
  };
  
  const openCancelModal = (reservation) => {
    setSelectedReservation(reservation);
    setShowCancelModal(true);
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <Badge bg="success">Confirmed</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      case 'completed':
        return <Badge bg="info">Completed</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };
  
  const filteredReservations = reservations.filter(reservation => {
    if (filterStatus === 'all') return true;
    return reservation.status === filterStatus;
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Reservations</h2>
        <Form.Select 
          style={{ width: 'auto' }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Reservations</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </Form.Select>
      </div>
      
      {filteredReservations.length === 0 ? (
        <Alert variant="info">
          {filterStatus === 'all' 
            ? 'You have no reservations yet.'
            : `You have no ${filterStatus} reservations.`}
          {filterStatus === 'all' && (
            <div className="mt-3">
              <Button as={Link} to="/" variant="primary">
                Browse Rooms
              </Button>
            </div>
          )}
        </Alert>
      ) : (
        <Row>
          {filteredReservations.map(reservation => {
            const isUpcoming = new Date(reservation.checkInDate) > new Date();
            const canCancel = reservation.status === 'confirmed' && isUpcoming;
            const canUpdate = reservation.status === 'confirmed' && isUpcoming;
            
            return (
              <Col key={reservation.id} md={6} className="mb-4">
                <Card 
                  className={`shadow-sm reservation-card ${reservation.status}`}
                >
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">{reservation.roomName}</h5>
                    {getStatusBadge(reservation.status)}
                  </Card.Header>
                  
                  <Card.Body>
                    <Row className="mb-3">
                      <Col xs={6}>
                        <div className="mb-2">
                          <small className="text-muted">Check-in</small>
                          <p className="mb-0 fw-bold">{new Date(reservation.checkInDate).toLocaleDateString()}</p>
                        </div>
                      </Col>
                      
                      <Col xs={6}>
                        <div className="mb-2">
                          <small className="text-muted">Check-out</small>
                          <p className="mb-0 fw-bold">{new Date(reservation.checkOutDate).toLocaleDateString()}</p>
                        </div>
                      </Col>
                    </Row>
                    
                    <div className="mb-3">
                      <small className="text-muted">Room Type</small>
                      <p className="mb-0">{reservation.roomType}</p>
                    </div>
                    
                    <div className="mb-3">
                      <small className="text-muted">Guests</small>
                      <p className="mb-0">{reservation.guests} {reservation.guests > 1 ? 'persons' : 'person'}</p>
                    </div>
                    
                    {reservation.specialRequests && (
                      <div className="mb-3">
                        <small className="text-muted">Special Requests</small>
                        <p className="mb-0">{reservation.specialRequests}</p>
                      </div>
                    )}
                    
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <div>
                        <small className="text-muted">Total Price</small>
                        <h5 className="mb-0 text-primary">${reservation.totalPrice}</h5>
                      </div>
                      
                      <div className="d-flex">
                        {canUpdate && (
                          <Button 
                            variant="outline-primary" 
                            className="me-2"
                            onClick={() => openUpdateModal(reservation)}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                        )}
                        
                        {canCancel && (
                          <Button 
                            variant="outline-danger"
                            onClick={() => openCancelModal(reservation)}
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
      
      {/* Cancel Reservation Modal */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Reservation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to cancel your reservation for <strong>{selectedReservation?.roomName}</strong>?</p>
          <p>Check-in: {selectedReservation && new Date(selectedReservation.checkInDate).toLocaleDateString()}</p>
          <p>Check-out: {selectedReservation && new Date(selectedReservation.checkOutDate).toLocaleDateString()}</p>
          <Alert variant="warning">
            <i className="fas fa-exclamation-triangle me-2"></i>
            This action cannot be undone.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
            Close
          </Button>
          <Button variant="danger" onClick={handleCancelReservation}>
            Cancel Reservation
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Update Reservation Modal */}
      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Reservation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleUpdateReservation}>
            <Form.Group className="mb-3">
              <Form.Label>Room</Form.Label>
              <Form.Control 
                type="text" 
                value={selectedReservation?.roomName || ''} 
                disabled 
              />
            </Form.Group>
            
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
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
                <Form.Group>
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
            
            <Form.Group className="mb-3">
              <Form.Label>Number of Guests</Form.Label>
              <Form.Control
                type="number"
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value))}
                min="1"
                max={selectedReservation?.room?.capacity || 4}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Special Requests (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowUpdateModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Update Reservation
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default ReservationList;