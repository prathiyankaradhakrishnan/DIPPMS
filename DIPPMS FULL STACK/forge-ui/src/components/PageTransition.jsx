import { useLocation } from 'react-router-dom';
import './PageTransition.css';

// Keys the wrapped tree by pathname so React remounts it on navigation,
// which retriggers the CSS morph-in animation for a smooth page-to-page feel.
export default function PageTransition({ children }) {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-transition">
      {children}
    </div>
  );
}
