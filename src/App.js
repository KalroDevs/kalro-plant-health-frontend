import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/App.css';
import './styles/SearchResults.css';

// Components
import TopBar from './components/Layout/TopBar';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import HeroSection from './components/Hero/HeroSection';
import ToolsSection from './components/Tools/ToolsSection';
import FeatureExtras from './components/Features/FeatureExtras';
import SearchResults from './pages/SearchResults';
import LoginModal from './components/Modals/LoginModal';
import RegisterModal from './components/Modals/RegisterModal';
import GenericModal from './components/Modals/GenericModal';

// Data
import { allItems } from './data/knowledgeBase';


//New SearchResults
import SearchResultsPage from './components/Search/SearchResultsPage';
// import SearchResultsPage from './components/SearchResultsPage';



console.log('Components loaded:', {
  TopBar: typeof TopBar,
  Navbar: typeof Navbar,
  Footer: typeof Footer,
  HeroSection: typeof HeroSection,
  ToolsSection: typeof ToolsSection,
  FeatureExtras: typeof FeatureExtras,
  SearchResults: typeof SearchResults,
  LoginModal: typeof LoginModal,
  RegisterModal: typeof RegisterModal,
  GenericModal: typeof GenericModal
});



function App() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showGenericModal, setShowGenericModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalContent, setModalContent] = useState('');

  const openModal = (title, content) => {
    setModalTitle(title);
    setModalContent(content);
    setShowGenericModal(true);
  };

  return (
    <Router>
      <div className="App">
        <TopBar 
          onLoginClick={() => setShowLoginModal(true)}
          onRegisterClick={() => setShowRegisterModal(true)}
        />
        <Navbar />
        
        <Routes>
          <Route path="/" element={
            <>
              <HeroSection allItems={allItems} />
              <ToolsSection openModal={openModal} />
              <FeatureExtras openModal={openModal} />
            </>
          } />
          
          <Route path="/search" element={<SearchResultsPage />} />
        </Routes>
        
        <Footer />
        
        {/* ToastContainer - simplified version */}
        <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        
        <LoginModal 
          show={showLoginModal} 
          onHide={() => setShowLoginModal(false)}
          onRegister={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
          }}
        />
        <RegisterModal 
          show={showRegisterModal} 
          onHide={() => setShowRegisterModal(false)}
          onLogin={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
          }}
        />
        <GenericModal 
          show={showGenericModal}
          onHide={() => setShowGenericModal(false)}
          title={modalTitle}
          content={modalContent}
        />
      </div>
    </Router>
  );
}

export default App;