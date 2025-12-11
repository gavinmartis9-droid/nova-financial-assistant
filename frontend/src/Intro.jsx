import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChartLine, FaShieldAlt, FaLightbulb, FaRegCalendarAlt } from 'react-icons/fa'; 

const Intro = () => {
    const navigate = useNavigate();

    const navigateToAuth = () => {
        navigate('/login');
    };

    const navigateToDashboard = () => {
        // Warning: This bypasses login! Only for testing/demo mode.
        navigate('/dashboard'); 
    };

    // --- Feature Data (Simulating the small cards in the image) ---
    const features = [
        { icon: <FaChartLine size={30} style={{color: 'var(--accent-color)'}} />, title: "Automated Budgeting", description: "Detects overspending and auto-suggests budget limits." },
        { icon: <FaShieldAlt size={30} style={{color: 'var(--accent-color)'}} />, title: "Smart Savings", description: "Identifies hidden savings opportunities based on past habits." },
        { icon: <FaLightbulb size={30} style={{color: 'var(--accent-color)'}} />, title: "Expense Tracking", description: "Categorizes transactions in real-time using the AI service." },
        { icon: <FaRegCalendarAlt size={30} style={{color: 'var(--accent-color)'}} />, title: "Future Prediction", description: "Predicts cash flow for the next 30 days based on recurring bills." },
    ];

    // --- STYLES FOR YOULEARN.AI LOOK ---
    const styles = {
        mainContainer: {
            backgroundColor: '#FFFFFF', 
            minHeight: '100vh',
        },
        // --- 1. Header Styles ---
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '15px 5%',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor: '#FFFFFF',
        },
        logoContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '1.5em',
            fontWeight: 800,
            color: 'var(--primary-color)',
        },
        logoImage: {
            width: '30px', /* Size of the logo symbol */
            height: '30px',
        },
        logoText: {
            fontWeight: 700,
            fontSize: '1.1em',
            color: 'var(--primary-color)',
        },
        nav: {
            display: 'flex',
            gap: '30px',
            alignItems: 'center',
            fontSize: '1em',
        },
        navItem: {
            cursor: 'pointer',
            padding: '5px 0',
            position: 'relative',
        },
        navItemActive: {
            fontWeight: 700,
            borderBottom: '2px solid var(--primary-color)',
        },
        upgradeButton: {
            backgroundColor: 'var(--accent-color)', /* Soft Green */
            color: 'white',
            fontWeight: 600,
            padding: '8px 20px',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'opacity 0.2s',
        },
        // --- 2. Hero Section Styles ---
        hero: {
            padding: '80px 5% 60px 5%',
            textAlign: 'center',
        },
        heroTitle: {
            fontSize: '3.5em',
            fontWeight: 800,
            marginBottom: '15px',
            lineHeight: 1.1,
        },
        heroSubtitle: {
            fontSize: '1.2em',
            color: '#6c757d',
            marginBottom: '40px',
        },
        buttonContainer: {
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginBottom: '40px',
        },
        mainButton: {
            padding: '15px 30px',
            fontSize: '1.1em',
            fontWeight: 600,
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid var(--primary-color)',
        },
        outlineButton: {
            backgroundColor: 'white',
            color: 'var(--primary-color)',
        },
        solidButton: {
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            boxShadow: '0 5px 15px rgba(26, 26, 26, 0.2)',
        },
        // --- 3. Feature Grid Styles ---
        featureGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '20px',
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 5% 80px 5%',
        },
        featureCard: {
            // Note: Using className="card-style" for common styles defined in index.css
            padding: '25px',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            minHeight: '150px',
        },
        cardTitle: {
            fontSize: '1.1em',
            fontWeight: 700,
            color: 'var(--primary-color)',
            margin: '0',
        },
        cardDescription: {
            fontSize: '0.9em',
            color: '#6c757d',
        },
    };

    return (
        <div style={styles.mainContainer}>
            {/* 1. TOP NAVIGATION / HEADER */}
            <header style={styles.header}>
                <div style={styles.logoContainer}>
                    {/* Using <img> tag for the actual logo file (nova_logo.svg in public) */}
                    <img src="/nova_logo.svg" alt="NOVA Logo" style={styles.logoImage} />
                    <span style={styles.logoText}>NOVA</span>
                </div> 
                <nav style={styles.nav}>
                    <div style={styles.navItem}>Features</div>
                    <div style={{...styles.navItem, ...styles.navItemActive}}>Pricing</div>
                    <div style={styles.navItem}>About</div>
                    <button style={styles.upgradeButton}>Upgrade</button>
                </nav>
            </header>

            {/* 2. HERO SECTION */}
            <section style={styles.hero}>
                <h1 style={styles.heroTitle}>Your AI Financial Assistant</h1>
                <h3 style={styles.heroSubtitle}>Manage your money, effortlessly, with NOVA's intelligent insights.</h3>
                
                <div style={styles.buttonContainer}>
                    <button 
                        style={{...styles.mainButton, ...styles.outlineButton}}
                        onClick={() => alert("Displays Feature Details")}
                    >
                        See features
                    </button>
                    <button 
                        style={{...styles.mainButton, ...styles.solidButton}}
                        onClick={navigateToAuth}
                    >
                        Start Learning (Login / Register)
                    </button>
                </div>
            </section>

            {/* 3. FEATURE GRID SECTION */}
            <section style={styles.featureGrid}>
                {features.map((feature, index) => (
                    // Applying the global card-style class
                    <div key={index} className="card-style" style={styles.featureCard}>
                        {feature.icon}
                        <h4 style={styles.cardTitle}>{feature.title}</h4>
                        <p style={styles.cardDescription}>{feature.description}</p>
                    </div>
                ))}
            </section>

             {/* Skip Login Button */}
             <div style={{textAlign: 'center', paddingBottom: '40px'}}>
                <button 
                    style={{...styles.mainButton, ...styles.outlineButton, border: '1px dashed #A0AEC0'}}
                    onClick={navigateToDashboard}
                >
                    Go to Dashboard (Skip Auth - For Evaluator Demo)
                </button>
            </div>
        </div>
    );
};

export default Intro;