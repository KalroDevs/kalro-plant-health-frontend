import React from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useToast } from '../../hooks/useToast';

const LoginModal = ({ show, onHide, onRegister }) => {
  const { showToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Login demo — personalized dashboard will be available in your account area', 'success');
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered className="rounded-4">
      <Modal.Header className="bg-success text-white" closeButton>
        <Modal.Title>Welcome Back</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control type="email" placeholder="Email address" required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control type="password" placeholder="Password" required />
          </Form.Group>
          <Button type="submit" className="btn btn-success w-100 rounded-3 fw-semibold">
            Sign In
          </Button>
          <p className="small text-muted text-center mt-3">
            New user?{' '}
            <button 
              type="button" 
              className="btn btn-link p-0 text-decoration-none"
              onClick={onRegister}
            >
              Create account
            </button>
          </p>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default LoginModal;