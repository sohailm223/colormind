'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAnimating, setIsAnimating] = useState(false);
  const [pageTitle, setPageTitle] = useState('');
  const prevPathname = useRef(pathname);

  useEffect(() => {
    // Only animate when pathname actually changes
    if (prevPathname.current !== pathname) {
      setIsAnimating(true);
      
      // Extract page title from pathname
      const segments = pathname.split('/').filter(Boolean);
      const title = segments[segments.length - 1] || 'Home';
      setPageTitle(title.charAt(0).toUpperCase() + title.slice(1).replace(/-/g, ' '));

      // Animation sequence
      const timer = setTimeout(() => {
        setIsAnimating(false);
      }, 1600); // Total animation time: 400ms in + 400-800ms wait + 400ms out

      prevPathname.current = pathname;
      
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  // Intercept link clicks
  useEffect(() => {
    const handleClick = (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      
      // Only intercept internal Next.js links
      if (href && href.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        
        // Extract title from link
        const title = link.getAttribute('title') || 
                     link.textContent.trim() || 
                     href.split('/').filter(Boolean).pop() || 'Page';
        
        setPageTitle(title.charAt(0).toUpperCase() + title.slice(1).replace(/-/g, ' '));
        setIsAnimating(true);

        // Wait for overlay to slide in, then navigate
        setTimeout(() => {
          router.push(href);
        }, 400);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [router]);

  return (
    <>
      {children}
      
      {/* Overlay Animation */}
      <div className={`page-transition-overlay ${isAnimating ? 'animating' : ''}`}>
        <div className="overlay-scene">
          <div className="overlay-label">
            <div className="overlay-label-content">{pageTitle}</div>
          </div>
          
          {/* Generate ribbons */}
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={i} className="overlay-ribbon" />
          ))}
        </div>
      </div>

      <style jsx>{`
        .page-transition-overlay {
          z-index: 1000;
          position: fixed;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          overflow: hidden;
          pointer-events: none;
          perspective: 1000px;
        }

        .overlay-scene {
          position: absolute;
          width: calc(100vw + 72.794vh);
          height: 100%;
          top: 0;
          left: -36.397vh;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 15vmin;
          perspective: 500px;
          background: linear-gradient(-20deg, #0E141C, #314B6E);
          transform: skew(20deg) translateX(172.794%);
          overflow: hidden;
          transition: none;
        }

        .animating .overlay-scene {
          animation: overlayIn 400ms ease-in-out forwards,
                     overlayOut 400ms ease-in-out 1200ms forwards;
        }

        .animating .overlay-label {
          animation: labelIn 2s ease-in-out forwards;
        }

        .overlay-label {
          position: absolute;
          width: 200%;
          height: 25vmin;
          line-height: 1;
          top: 50vh;
          left: -50%;
          background: rgba(96, 126, 162, 0.4);
          color: #E0D6D3;
          mix-blend-mode: multiply;
          display: flex;
          justify-content: center;
          align-items: center;
          transform: skewY(-10deg) translateY(-50%);
        }

        .overlay-label-content {
          transform: skew(-20deg);
          font-weight: 600;
        }

        .overlay-ribbon {
          position: absolute;
          width: 200px;
          height: 10px;
          background: #ff5656;
          left: 0;
          top: 0;
          z-index: -2;
        }

        .animating .overlay-ribbon {
          animation: ribbon 750ms infinite linear both;
        }

        .overlay-ribbon:nth-child(1) {
          background-color: #1F3346;
          top: 23vh;
          animation-delay: 1234ms;
          width: 456px;
        }

        .overlay-ribbon:nth-child(2) {
          background-color: #496F92;
          top: 67vh;
          animation-delay: 789ms;
          width: 289px;
        }

        .overlay-ribbon:nth-child(3) {
          background-color: #607EA2;
          top: 89vh;
          animation-delay: 456ms;
          width: 378px;
        }

        .overlay-ribbon:nth-child(4) {
          background-color: #8197AC;
          top: 12vh;
          animation-delay: 1567ms;
          width: 534px;
        }

        .overlay-ribbon:nth-child(5) {
          background-color: #0E141C;
          top: 56vh;
          animation-delay: 234ms;
          width: 312px;
        }

        .overlay-ribbon:nth-child(6) {
          background-color: #314B6E;
          top: 78vh;
          animation-delay: 1890ms;
          width: 423px;
        }

        .overlay-ribbon:nth-child(7) {
          background-color: #C0A9A3;
          top: 34vh;
          animation-delay: 678ms;
          width: 267px;
        }

        .overlay-ribbon:nth-child(8) {
          background-color: #1F3346;
          top: 91vh;
          animation-delay: 1123ms;
          width: 489px;
        }

        .overlay-ribbon:nth-child(9) {
          background-color: #607EA2;
          top: 45vh;
          animation-delay: 345ms;
          width: 356px;
        }

        .overlay-ribbon:nth-child(10) {
          background-color: #496F92;
          top: 72vh;
          animation-delay: 1678ms;
          width: 401px;
        }

        .overlay-ribbon:nth-child(11) {
          background-color: #8197AC;
          top: 18vh;
          animation-delay: 890ms;
          width: 512px;
        }

        .overlay-ribbon:nth-child(12) {
          background-color: #E0D6D3;
          top: 83vh;
          animation-delay: 1456ms;
          width: 334px;
        }

        .overlay-ribbon:nth-child(13) {
          background-color: #314B6E;
          top: 61vh;
          animation-delay: 567ms;
          width: 445px;
        }

        .overlay-ribbon:nth-child(14) {
          background-color: #607EA2;
          top: 28vh;
          animation-delay: 1234ms;
          width: 298px;
        }

        .overlay-ribbon:nth-child(15) {
          background-color: #1F3346;
          top: 94vh;
          animation-delay: 789ms;
          width: 467px;
        }

        @keyframes overlayIn {
          from {
            transform: skew(20deg) translate3d(172.794%, 0, 0);
          }
          to {
            transform: skew(20deg) translate3d(0, 0, 0);
          }
        }

        @keyframes overlayOut {
          from {
            transform: skew(20deg) translate3d(0, 0, 0);
          }
          to {
            transform: skew(20deg) translate3d(-100%, 0, 0);
          }
        }

        @keyframes labelIn {
          from {
            transform: skewY(-10deg) translateY(-50%) rotateY(10deg);
          }
          to {
            transform: skewY(-10deg) translateY(-50%) rotateY(-10deg);
          }
        }

        @keyframes ribbon {
          from {
            transform: translateZ(-100px) rotateY(-5deg) skew(-20deg) translateX(-100%);
          }
          to {
            transform: translateZ(-100px) rotateY(-5deg) skew(-20deg) translateX(calc(100vw + 72.794vh));
          }
        }
      `}</style>
    </>
  );
}