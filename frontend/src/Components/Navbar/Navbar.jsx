import React, { useContext, useState } from 'react';
import './Navbar.css';
import logo from '../Assets/logo.png';
import cart_icon from '../Assets/cart_icon.png';
import { Link } from 'react-router-dom';
import { ShopContext } from '../../Context/ShopContext';
import { FiMenu, FiX } from "react-icons/fi";

const Navbar = () => {
  const [menu, setMenu] = useState("shop");
  const [menuOpen, setMenuOpen] = useState(false);
  const { getTotalCartItems } = useContext(ShopContext);

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="nav-logo">
        <img src={logo} alt="logo" />
        <p>SHOPPER</p>
      </div>

      {/* Hamburger */}
      <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <FiX size={28} /> : <FiMenu size={28} />}
      </div>

      {/* Menu */}
      <ul className={`nav-menu ${menuOpen ? "open" : ""}`}>
        <li onClick={() => { setMenu("shop"); setMenuOpen(false); }}>
          <Link to="/">Shop</Link>
          {menu === "shop" && <hr />}
        </li>
        <li onClick={() => { setMenu("mens"); setMenuOpen(false); }}>
          <Link to="/men">Men</Link>
          {menu === "men" && <hr />}
        </li>
        <li onClick={() => { setMenu("womens"); setMenuOpen(false); }}>
          <Link to="/women">Women</Link>
          {menu === "women" && <hr />}
        </li>
        <li onClick={() => { setMenu("kids"); setMenuOpen(false); }}>
          <Link to="/kid">Kids</Link>
          {menu === "kid" && <hr />}
        </li>

        {/* Show Login + Cart inside menu on mobile */}
        <div className="nav-login-cart mobile-only">
         {localStorage.getItem('auth-token')
        ?<button onClick={()=>{localStorage.removeItem('auth-token');window.location.replace('/')}}>Log Out</button>
        : <Link to="/login"><button>Login</button></Link>}
          <Link to="/cart"><img src={cart_icon} alt="cart" /></Link>
          <div className="nav-cart-count">{getTotalCartItems()}</div>
        </div>
      </ul>

      {/* Desktop Login + Cart */}
      <div className="nav-login-cart desktop-only">
        {localStorage.getItem('auth-token')
        ?<button onClick={()=>{localStorage.removeItem('auth-token');window.location.replace('/')}}>Log Out</button>
        : <Link to="/login"><button>Login</button></Link>}
        <Link to="/cart"><img src={cart_icon} alt="cart" /></Link>
        <div className="nav-cart-count">{getTotalCartItems()}</div>
      </div>
    </nav>
  );
};

export default Navbar;
