import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const AuthModal = ({ show, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content" style={{ backgroundColor: '#2a2a2a', color: 'white' }}>
          <div className="modal-header border-0">
            <h5 className="modal-title">
              {isLogin ? 'Login' : 'Create Account'}
            </h5>
            <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">
            {isLogin ? (
              <LoginForm 
                onClose={onClose} 
                switchToRegister={() => setIsLogin(false)}
              />
            ) : (
              <RegisterForm 
                onClose={onClose} 
                switchToLogin={() => setIsLogin(true)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;