import React from 'react';
import { Modal } from 'react-bootstrap';

const GenericModal = ({ show, onHide, title, content }) => {
  return (
    <Modal show={show} onHide={onHide} centered className="rounded-4">
      <Modal.Header className="bg-success text-white" closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-secondary" onClick={onHide}>
          Close
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default GenericModal;