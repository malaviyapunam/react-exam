import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap';
import { logout } from '../redux/actions/authActions';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <BootstrapNavbar bg="primary" variant="dark" expand="lg" className="mb-4">
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/">
          <i className="fas fa-hotel me-2"></i>
          Hotel Management System
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">
              <i className="fas fa-bed me-1"></i> Rooms
            </Nav.Link>
            {isAuthenticated && (
              <>
                <Nav.Link as={Link} to="/reservations">
                  <i className="fas fa-calendar-check me-1"></i> My Reservations
                </Nav.Link>
                <Nav.Link as={Link} to="/add-room">
                  <i className="fas fa-plus-circle me-1"></i> Add Room
                </Nav.Link>
              </>
            )}
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <>
                <Nav.Item className="d-flex align-items-center text-white me-3">
                  <i className="fas fa-user-circle me-1"></i>
                  {user?.displayName || 'User'}
                </Nav.Item>
                <Button variant="outline-light" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-1"></i> Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="text-white">
                  <i className="fas fa-sign-in-alt me-1"></i> Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="text-white">
                  <i className="fas fa-user-plus me-1"></i> Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;