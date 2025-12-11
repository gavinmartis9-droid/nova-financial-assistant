// nova/frontend/src/Auth.jsx

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google'; 
import { FcGoogle } from 'react-icons/fc'; 

// CRITICAL: Use a RELATIVE path for the API. 
// When deployed to Render, this will automatically become https://nova.onrender.com/api
const API_BASE_URL = '/api'; 

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // --- (rest of logic and handlers are unchanged) ---
    const switchMode = () => {
        setIsLogin(!isLogin);
        setMessage('');
        setError('');
        setEmail('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        const endpoint = isLogin ? '/user/login' : '/user/register';
        
        try {
            // NOTE: axios automatically prepends the current domain (nova.onrender.com) to /api
            const response = await axios.post(`${API_BASE_URL}${endpoint}`, { email, password }); 

            if (isLogin) {
                localStorage.setItem('token', response.data.token);
                setMessage('Login successful! Redirecting...');
                navigate('/dashboard');
            } else {
                setMessage(response.data.message + ' Please log in.');
                setIsLogin(true);
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'An unexpected error occurred.';
            setError(errorMessage);
        }
    };
    
    const handleGoogleSuccess = async (response) => {
        setMessage('Logging in with Google...');
        setError('');

        try {
            const res = await axios.post(`${API_BASE_URL}/user/google-login`, {
                idToken: response.credential,
            });

            localStorage.setItem('token', res.data.token);
            setMessage('Google Login successful! Redirecting...');
            navigate('/dashboard');

        } catch (err) {
            console.error('Google Login Error:', err);
            setError(err.response?.data?.error || 'Failed to authenticate with Google.');
        }
    };

    const handleGoogleFailure = (error) => {
        console.error('Google Login Failed:', error);
        setError('Google login failed. Please try again.');
    };


    // --- (The rest of the styles and render function are unchanged) ---
    const styles = {
        container: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            backgroundColor: '#F9FAFB', 
            padding: '20px',
        },
        card: {
            backgroundColor: '#ffffff',
            borderRadius: '20px', 
            boxShadow: '0 15px 30px rgba(0, 0, 0, 0.08)',
            padding: '40px',
            maxWidth: '450px',
            width: '100%',
            textAlign: 'center',
            border: '1px solid #EFEFEF',
        },
        logoContainer: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            marginBottom: '30px',
        },
        logoImage: {
            width: '40px',
            height: '40px',
        },
        logoText: {
            fontWeight: 700,
            fontSize: '1.5em',
            color: 'var(--primary-color)',
        },
        title: {
            color: 'var(--primary-color)',
            marginBottom: '8px',
            fontSize: '1.8em',
            fontWeight: 700,
        },
        subtitle: {
            color: '#6c757d',
            marginBottom: '30px',
            fontSize: '1em',
        },
        input: {
            width: '100%',
            padding: '14px 18px',
            fontSize: '1em',
            border: '1px solid var(--border-color)', 
            borderRadius: '12px', 
            boxSizing: 'border-box',
            backgroundColor: '#F9FAFB', 
        },
        googleButtonContainer: {
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '20px',
        },
        separator: {
            margin: '25px 0',
            fontSize: '0.9em',
            color: '#A0AEC0',
            display: 'flex',
            alignItems: 'center',
        },
        line: {
            flexGrow: 1,
            height: '1px',
            backgroundColor: '#EFEFEF',
        },
        passwordInputGroup: {
            marginBottom: '20px',
            textAlign: 'left',
        },
        signButton: {
            width: '100%',
            padding: '14px',
            fontSize: '1em',
            fontWeight: '600',
            backgroundColor: 'var(--primary-color)', 
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'opacity 0.2s',
        },
        switchButton: {
            marginTop: '25px',
            color: '#6c757d',
            cursor: 'pointer',
            fontSize: '0.9em',
            textDecoration: 'none',
        },
        message: {
             marginTop: '15px',
            padding: '10px',
            borderRadius: '12px',
        }
    };

    const CustomGoogleButton = ({ onClick }) => (
        <button 
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                padding: '14px',
                fontSize: '1em',
                fontWeight: '600',
                backgroundColor: '#FFFFFF',
                color: 'var(--primary-color)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
            }}
        >
            <FcGoogle size={24} style={{ marginRight: '10px' }} />
            Continue with Google
        </button>
    );

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {/* Logo rendering */}
                <div style={styles.logoContainer}>
                    <img src="/nova_logo.svg" alt="NOVA Logo" style={styles.logoImage} />
                    <span style={styles.logoText}>NOVA</span>
                </div>
                
                <h2 style={styles.title}>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
                <p style={styles.subtitle}>Manage your finances effortlessly.</p>

                {/* Google Login Component */}
                <div style={styles.googleButtonContainer}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleFailure}
                        render={({ onClick }) => (
                            <CustomGoogleButton onClick={onClick} />
                        )}
                        useOneTap={false}
                        text="continue_with"
                    />
                </div>
                {/* End Google Login Component */}

                <div style={styles.separator}>
                    <div style={styles.line}></div>
                    <span style={{ margin: '0 10px' }}>OR</span>
                    <div style={styles.line}></div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.passwordInputGroup}>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{...styles.input, marginBottom: '15px'}}
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" style={styles.signButton}>
                        {isLogin ? 'Sign In to NOVA' : 'Register and Sign In'}
                    </button>
                </form>

                {(message || error) && (
                    <div style={styles.message}>
                        {message || error}
                    </div>
                )}

                <div style={styles.switchButton} onClick={switchMode}>
                    {isLogin ? 
                        <span>Need an account? <span style={{fontWeight: '700', color: 'var(--primary-color)'}}>Register</span></span> 
                        : 
                        <span>Already have an account? <span style={{fontWeight: '700', color: 'var(--primary-color)'}}>Sign In</span></span>
                    }
                </div>
            </div>
        </div>
    );
};

export default Auth;