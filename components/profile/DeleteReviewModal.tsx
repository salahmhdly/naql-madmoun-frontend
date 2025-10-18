import React, { useState, useEffect } from 'react';
import '../auth/Modal.css';
import './DeleteReviewModal.css';

interface DeleteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: any | null;
}

const DeleteReviewModal: React.FC<DeleteReviewModalProps> = ({ isOpen, onClose, review }) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setReason('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const reasons = [
    'تعليق غير مرغوب فيه أو إسبام',
    'محتوى يحض على الكراهية أو عنيف',
    'مضايقة أو تنمر',
    'معلومات زائفة',
    'سبب آخر'
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-handle-bar"></div>
        <h2>سبب حذف التقييم</h2>
        <p className="modal-subtitle">سيتم حذف هذا التقييم نهائياً. هذا الإجراء لا يمكن التراجع عنه.</p>
        
        <div className="delete-reason-list">
          {reasons.map(r => (
            <button 
              key={r}
              className={`reason-btn ${reason === r ? 'selected' : ''}`}
              onClick={() => setReason(r)}
            >
              {r}
            </button>
          ))}
        </div>
        
        <button className="btn btn-danger modal-btn" disabled>
          حذف التقييم نهائياً
        </button>
      </div>
    </div>
  );
};

export default DeleteReviewModal;
