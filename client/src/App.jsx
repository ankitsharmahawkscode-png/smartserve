import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import DashboardHome from './components/DashboardHome.jsx';
import Home from './pages/public/Home.jsx';
import About from './pages/public/About.jsx';
import Contact from './pages/public/Contact.jsx';
import NotFound from './pages/public/NotFound.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import ForgotPassword from './pages/public/ForgotPassword.jsx';
import ResetPassword from './pages/public/ResetPassword.jsx';
import Services from './pages/public/Services.jsx';
import ServiceDetail from './pages/public/ServiceDetail.jsx';
import CategoryPage from './pages/public/CategoryPage.jsx';
import Blog from './pages/public/Blog.jsx';
import BlogPost from './pages/public/BlogPost.jsx';
import WhatWeOffer from './pages/public/WhatWeOffer.jsx';
import CustomizedSolutions from './pages/public/CustomizedSolutions.jsx';
import CustomerSupport from './pages/public/CustomerSupport.jsx';
import Consultation from './pages/public/Consultation.jsx';
import BecomeTechnician from './pages/public/BecomeTechnician.jsx';
import Careers from './pages/public/Careers.jsx';
import Faq from './pages/public/Faq.jsx';
import { PrivacyPolicy, Terms, RefundPolicy, CookiePolicy } from './pages/public/Legal.jsx';
import AcCalculator from './pages/public/AcCalculator.jsx';
import Author from './pages/public/Author.jsx';
import LoginHelp from './pages/public/LoginHelp.jsx';
import HelpCenter from './pages/public/HelpCenter.jsx';
import Pricing from './pages/public/Pricing.jsx';
import SitemapPage from './pages/public/SitemapPage.jsx';
import Book from './pages/customer/Book.jsx';
import MyBookings from './pages/customer/MyBookings.jsx';
import BookingDetail from './pages/customer/BookingDetail.jsx';
import Profile from './pages/customer/Profile.jsx';
import Payments from './pages/customer/Payments.jsx';
import Reviews from './pages/customer/Reviews.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminServices from './pages/admin/AdminServices.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminTechnicians from './pages/admin/AdminTechnicians.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';
import AdminMessages from './pages/admin/AdminMessages.jsx';
import AdminAudit from './pages/admin/AdminAudit.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminApplications from './pages/admin/AdminApplications.jsx';
import AdminBlog from './pages/admin/AdminBlog.jsx';
import AdminCoupons from './pages/admin/AdminCoupons.jsx';
import AdminProfile from './pages/admin/AdminProfile.jsx';
import AdminStaff from './pages/admin/AdminStaff.jsx';
import TechOverview from './pages/technician/TechOverview.jsx';
import JobList from './pages/technician/JobList.jsx';
import JobDetail from './pages/technician/JobDetail.jsx';
import Earnings from './pages/technician/Earnings.jsx';
import TechProfile from './pages/technician/TechProfile.jsx';
import AcBillCalculator from './pages/public/AcBillCalculator.jsx';
import WaterTankCalculator from './pages/public/WaterTankCalculator.jsx';
import Tools from './pages/public/Tools.jsx';
import InstallApp from './pages/public/InstallApp.jsx';
import ForBusiness from './pages/public/ForBusiness.jsx';
import ScrollToTop from './components/ScrollToTop';
import BookingConfirmed from './pages/customer/BookingConfirmed.jsx';
import Locations from './pages/public/Locations';
import CityDetail from './pages/public/CityDetail';
import Corporate from './pages/public/Corporate';
import GiftCards from './pages/public/GiftCards';
import Shop from './pages/public/Shop';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import ProductDetail from './pages/public/ProductDetail.jsx';
import Checkout from './pages/public/Checkout.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import MyOrders from './pages/customer/MyOrders.jsx'; // ⬅️ ADD THIS LINE
import AdminBanners from './pages/admin/AdminBanners.jsx';
const dash = (role, pages, home = <DashboardHome />) => (
  <Route element={<ProtectedRoute role={role} />}>
    <Route path={`/${role}`} element={<DashboardLayout role={role} />}>
      <Route index element={home} />
      {pages.map(([path, element]) => <Route key={path} path={path} element={element} />)}
    </Route>
  </Route>
);

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
           <Route path="/locations" element={<Locations />} />
        <Route path="/locations/:city" element={<CityDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/login-help" element={<LoginHelp />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/author/:slug" element={<Author />} />
        <Route path="/what-we-offer" element={<WhatWeOffer />} />
        <Route path="/customized-solutions" element={<CustomizedSolutions />} />
        <Route path="/customer-support" element={<CustomerSupport />} />
        <Route path="/consultation" element={<Consultation />} />
        <Route path="/become-a-technician" element={<BecomeTechnician />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/help" element={<HelpCenter />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/ac-tonnage-calculator" element={<AcCalculator />} />
        <Route path="/sitemap" element={<SitemapPage />} />
        <Route path="/tools" element={<Tools />} />
<Route path="/ac-electricity-bill-calculator" element={<AcBillCalculator />} />
<Route path="/water-tank-calculator" element={<WaterTankCalculator />} />
<Route path="/install" element={<InstallApp />} />
<Route path="/for-business" element={<ForBusiness />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/corporate" element={<Corporate />} />
<Route path="/gift-cards" element={<GiftCards />} />
<Route path="/shop" element={<Shop />} />
<Route path="/shop/:id" element={<ProductDetail />} /> {/* 👈 Add this */}

        <Route element={<ProtectedRoute role="customer" />}>
  <Route path="/checkout" element={<Checkout />} />
</Route>
      </Route>

      {dash('customer', [
        ['bookings', <MyBookings />],
        ['book/:serviceId', <Book />],
        ['bookings/:id', <BookingDetail />],
        ['payments', <Payments />],
        ['reviews', <Reviews />],
        ['booked', <BookingConfirmed />],
         ['orders', <MyOrders />],
           ['profile', <Profile />],
      ])}

      {dash('technician', [
        ['jobs', <JobList />],
        ['jobs/:id', <JobDetail />],
        ['history', <JobList history />],
        ['earnings', <Earnings />],
        ['profile', <TechProfile />],
      ], <TechOverview />)}

      {dash('admin', [
        ['bookings', <AdminBookings />],
        ['services', <AdminServices />],
        ['categories', <AdminCategories />],
        ['technicians', <AdminTechnicians />],
        ['customers', <AdminCustomers />],
        ['payments', <AdminPayments />],
        ['reviews', <AdminReviews />],
        ['messages', <AdminMessages />],
        ['audit', <AdminAudit />],
        ['settings', <AdminSettings />],
        ['blogs', <AdminBlog />],
        ['coupons', <AdminCoupons />],
        ['applications', <AdminApplications />],
        ['products', <AdminProducts />], 
        ['orders', <AdminOrders />], 
        ['profile', <AdminProfile />],
        ['staff', <AdminStaff />],
        ['banners', <AdminBanners />],
      ], <AdminOverview />)}
    </Routes>
    </>
  );
}