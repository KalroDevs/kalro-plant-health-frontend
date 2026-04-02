import React from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useToast } from '../../hooks/useToast';

const RegisterModal = ({ show, onHide, onLogin }) => {
  const { showToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Registration demo — after login, you will access personalized dashboard and tools', 'success');
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered className="rounded-4">
      <Modal.Header className="bg-success text-white" closeButton>
        <Modal.Title>Create Account</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control type="text" placeholder="Full Name" required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control type="email" placeholder="Email" required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Select required>
              <option>Farmer</option>
              <option>Researcher</option>
              <option>Extension Officer</option>
              <option>Input Supplier</option>
              <option>Regulator</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control type="password" placeholder="Password" required />
          </Form.Group>
          <Button type="submit" className="btn btn-success w-100 rounded-3 fw-semibold">
            Register
          </Button>
          <p className="small text-muted text-center mt-3">
            Already have an account?{' '}
            <button 
              type="button" 
              className="btn btn-link p-0 text-decoration-none"
              onClick={onLogin}
            >
              Sign In
            </button>
          </p>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default RegisterModal;