import { NavLink } from 'react-router-dom';

// Tabs shown at the top of every admin page
export default function AdminNav() {
  return (
    <nav className="admin-nav" aria-label="Admin sections">
      <NavLink to="/admin/products">Products</NavLink>
      <NavLink to="/admin/orders">Orders</NavLink>
      <NavLink to="/admin/tutorials">Tutorials</NavLink>
    </nav>
  );
}
