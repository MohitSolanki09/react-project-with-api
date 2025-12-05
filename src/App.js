import { Routes, Route } from 'react-router-dom';
import './App.css';

import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import PageTransition from './components/PageTransition';
import DocumentHead from './components/DocumentHead';
import Home from './pages/Home';
import About from './pages/About';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AudioTour from './pages/AudioTour';
import Blog from './pages/Blog';
import Event from './pages/Event';
import Contact from './pages/Contact';
import Hours from './pages/Hours';
import Blog_Detail from './pages/Blog_Detail';
import KnowBeforeYouGo from './pages/KnowBeforeYouGo';

function App() {
  return (
    <div className="App">
      <DocumentHead />
      <Header />
      <PageTransition>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/audiotour" element={<AudioTour />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Blog_Detail />} />
          <Route path="/event" element={<Event />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/hours" element={<Hours />} />
          <Route path="/know-before-you-go" element={<KnowBeforeYouGo />} />
        </Routes>
      </PageTransition>
      <Footer />
    </div>
  );
}

export default App;




