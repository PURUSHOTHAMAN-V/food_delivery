# 🍕 Online Food Delivery System (Zomato Clone)

A comprehensive full-stack web application for online food ordering, built with Java Spring Boot backend and React frontend, replicating all major features of popular food delivery platforms like Zomato.

## 📋 Table of Contents
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Database Configuration](#database-configuration)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## 🚀 Features

### 👥 Customer Features
- **Authentication & Profile Management**
  - User registration with email verification
  - Secure login/logout with JWT tokens
  - Profile management with multiple delivery addresses
  - Social login integration (Google, Facebook)
  - Password reset functionality

- **Restaurant Discovery & Search**
  - Advanced search by name, cuisine, dish
  - Location-based restaurant discovery
  - Filter by cuisine, rating, price, delivery time
  - Sort by popularity, rating, cost for two
  - Featured restaurants and collections

- **Menu Browsing & Ordering**
  - Complete menu with categories
  - Dish customization (size, toppings, spice level)
  - Smart cart management
  - Multiple payment options (Cards, UPI, Wallets, COD)
  - Coupon and promo code application

- **Order Management**
  - Real-time order tracking with live map
  - Order history with reorder functionality
  - Order cancellation within time limits
  - Invoice download and order receipts

- **Reviews & Ratings**
  - Rate food quality and delivery experience
  - Write detailed reviews with photo uploads
  - View and filter other customer reviews
  - Mark helpful reviews

- **Additional Features**
  - Favorite restaurants management
  - Wallet system for cashback and refunds
  - Referral program with rewards
  - Push notifications for order updates

### 🏪 Restaurant Features
- **Restaurant Management**
  - Complete restaurant profile setup
  - Business verification and document upload
  - Opening hours and delivery radius configuration
  - Multiple restaurant image uploads

- **Menu Management**
  - Create and organize menu categories
  - Add/edit menu items with variations
  - Set preparation times and availability
  - Bulk menu upload via CSV/Excel
  - Daily specials and combo offers

- **Order Operations**
  - Real-time order notifications with sound alerts
  - Accept/reject incoming orders
  - Update order preparation status
  - Kitchen Order Ticket (KOT) printing
  - Order modification handling

- **Analytics & Reports**
  - Daily/weekly/monthly sales reports
  - Popular dishes and customer insights
  - Revenue analytics with charts
  - Customer ratings overview
  - Peak hours analysis

- **Promotions & Marketing**
  - Create restaurant-specific offers
  - Time-bound promotional campaigns
  - Discount percentage settings
  - Free delivery campaigns

### 🛡️ Admin Features
- **Platform Management**
  - Comprehensive dashboard with analytics
  - User and restaurant management
  - Order monitoring and dispute resolution
  - Content management (banners, collections)

- **Business Operations**
  - Restaurant verification and approval
  - Commission rate management
  - Payment processing and payouts
  - Platform-wide offer management

- **Analytics & Reporting**
  - Revenue forecasting and growth metrics
  - User acquisition and retention analysis
  - Restaurant performance monitoring
  - Generate custom reports

## 💻 Technology Stack

### Backend
- **Framework:** Java Spring Boot 3.x
- **Security:** Spring Security with JWT Authentication
- **Database:** MySQL 8.x with Spring Data JPA
- **Server:** Apache Tomcat (Embedded)
- **Build Tool:** Maven
- **Real-time:** WebSocket for live updates
- **Email:** Spring Mail for notifications
- **Documentation:** Swagger/OpenAPI 3

### Frontend
- **Framework:** React 18 with Hooks
- **Routing:** React Router DOM
- **Styling:** Bootstrap 5 + Custom CSS
- **HTTP Client:** Axios for API calls
- **State Management:** React Context API
- **Icons:** Lucide React
- **Maps:** Google Maps API integration
- **Real-time:** WebSocket client

### Database
- **Primary Database:** MySQL 8.x
- **ORM:** Hibernate with Spring Data JPA
- **Connection Pooling:** HikariCP
- **Migration:** Automatic schema updates

### Additional Services
- **File Storage:** Cloudinary for image uploads
- **Payment Gateway:** Razorpay/Stripe integration
- **Email Service:** Gmail SMTP
- **Maps & Location:** Google Maps API
- **Real-time Updates:** WebSocket

## 📁 Project Structure

```
food-delivery-system/
├── backend/                          # Spring Boot Backend
│   ├── src/main/java/com/fooddelivery/
│   │   ├── config/                   # Configuration classes
│   │   ├── controller/               # REST Controllers
│   │   ├── dto/                      # Data Transfer Objects
│   │   ├── entity/                   # JPA Entities
│   │   ├── repository/               # JPA Repositories
│   │   ├── service/                  # Business Logic Services
│   │   ├── security/                 # Security Configuration
│   │   ├── exception/                # Custom Exceptions
│   │   └── util/                     # Utility Classes
│   ├── src/main/resources/
│   │   ├── application.properties    # App Configuration
│   │   └── static/                   # Static Resources
│   └── pom.xml                       # Maven Dependencies
├── frontend/                         # React Frontend
│   ├── public/                       # Public Assets
│   ├── src/
│   │   ├── components/               # Reusable Components
│   │   │   ├── common/               # Common UI Components
│   │   │   ├── customer/             # Customer Components
│   │   │   ├── restaurant/           # Restaurant Components
│   │   │   └── admin/                # Admin Components
│   │   ├── pages/                    # Page Components
│   │   ├── services/                 # API Services
│   │   ├── context/                  # React Context
│   │   ├── hooks/                    # Custom Hooks
│   │   ├── utils/                    # Utility Functions
│   │   └── styles/                   # CSS Styles
│   ├── package.json                  # NPM Dependencies
│   └── package-lock.json
├── docs/                             # Documentation
├── uploads/                          # File Upload Directory
├── docker-compose.yml                # Docker Configuration
├── .gitignore                        # Git Ignore Rules
└── README.md                         # Project Documentation
```

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Java Development Kit (JDK) 17 or higher**
- **Node.js 18.x or higher** and npm
- **MySQL 8.x** Server
- **Git** for version control
- **Maven 3.8+** (or use included Maven wrapper)
- **VS Code** or IntelliJ IDEA (recommended)

### Recommended Tools
- **MySQL Workbench** for database management
- **Postman** for API testing
- **Chrome DevTools** for frontend debugging

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd food-delivery-system
```

### 2. Database Setup
1. **Install MySQL** and start the MySQL service
2. **Create Database:**
   ```sql
   CREATE DATABASE food_delivery_db;
   USE food_delivery_db;
   ```
3. **Create MySQL User** (optional):
   ```sql
   CREATE USER 'fooddelivery'@'localhost' IDENTIFIED BY 'Vapcare@24x7';
   GRANT ALL PRIVILEGES ON food_delivery_db.* TO 'fooddelivery'@'localhost';
   FLUSH PRIVILEGES;
   ```

### 3. Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Configure application.properties:**
   - Update `src/main/resources/application.properties`
   - Set your MySQL credentials
   - Configure email settings for notifications
   - Add payment gateway keys

3. **Install dependencies and run:**
   ```bash
   # Using Maven wrapper (recommended)
   ./mvnw clean install
   ./mvnw spring-boot:run
   
   # Or using installed Maven
   mvn clean install
   mvn spring-boot:run
   ```

4. **Verify backend is running:**
   - Open http://localhost:8080/api/health
   - Check Swagger documentation at http://localhost:8080/swagger-ui.html

### 4. Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Verify frontend is running:**
   - Open http://localhost:3000
   - Application should load successfully

### 5. Environment Variables

Create `.env` files in respective directories:

**Backend (.env):**
```env
DB_URL=jdbc:mysql://localhost:3306/food_delivery_db
DB_USERNAME=root
DB_PASSWORD=Vapcare@24x7
JWT_SECRET=YourSecretKeyForJWTTokenGeneration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**Frontend (.env):**
```env
REACT_APP_API_BASE_URL=http://localhost:8080/api
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
```

## 🗄️ Database Configuration

### Database Schema Overview

The application uses 27 main tables to handle all functionalities:

#### Core Tables:
- `users` - User authentication and profiles
- `restaurants` - Restaurant information and settings
- `menu_categories` - Menu organization
- `menu_items` - Food items with details
- `orders` - Order management and tracking
- `cart` - Shopping cart functionality

#### Feature Tables:
- `ratings_reviews` - Customer feedback system
- `coupons` - Discount and promotion management
- `notifications` - User notification system
- `wallet` - Digital wallet functionality
- `favorites` - User favorite restaurants

#### Analytics Tables:
- `order_status_history` - Order tracking history
- `admin_logs` - Administrative actions
- `platform_settings` - System configuration

### Sample Data
The application includes sample data for:
- Demo restaurants with menus
- Sample customers and orders
- Default cuisines and categories
- Initial platform settings

## 📚 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register           # User registration
POST   /api/auth/login              # User login  
POST   /api/auth/verify-email       # Email verification
POST   /api/auth/forgot-password    # Password reset request
POST   /api/auth/reset-password     # Reset password
GET    /api/auth/me                 # Get current user
```

### Customer Endpoints
```
GET    /api/restaurants             # Get restaurants with filters
GET    /api/restaurants/:id         # Get restaurant details
GET    /api/restaurants/:id/menu    # Get restaurant menu
POST   /api/cart/items              # Add item to cart
GET    /api/orders                  # Get user orders
POST   /api/orders                  # Place new order
GET    /api/orders/:id/track        # Track order status
```

### Restaurant Endpoints
```
GET    /api/restaurant/dashboard    # Restaurant dashboard
POST   /api/restaurant/menu-items   # Add menu item
GET    /api/restaurant/orders       # Get restaurant orders
PATCH  /api/restaurant/orders/:id/accept  # Accept order
```

### Admin Endpoints
```
GET    /api/admin/dashboard         # Admin dashboard statistics
GET    /api/admin/restaurants       # Get all restaurants
PATCH  /api/admin/restaurants/:id/verify  # Verify restaurant
GET    /api/admin/analytics         # Platform analytics
```

**Complete API documentation available at:** http://localhost:8080/swagger-ui.html

## 🎯 Key Features Implementation

### Real-time Order Tracking
- WebSocket integration for live order status updates
- Google Maps integration for delivery tracking
- Push notifications for status changes

### Payment Integration
- Multiple payment gateways (Razorpay, Stripe)
- Secure payment processing
- Wallet system with transaction history
- Refund and cancellation handling

### Search & Recommendations
- Elasticsearch-powered search (optional)
- Advanced filtering and sorting
- Personalized restaurant recommendations
- Trending and popular suggestions

### Security Features
- JWT-based authentication
- Role-based access control (Customer, Restaurant, Admin)
- Password encryption with BCrypt
- Input validation and sanitization
- CORS and XSS protection

## 🚢 Deployment

### Using Docker
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Deployment
1. **Backend:** Package as JAR and deploy to server
2. **Frontend:** Build production bundle and serve with Nginx
3. **Database:** Use managed MySQL service (AWS RDS, Google Cloud SQL)

## 🧪 Testing

### Backend Testing
```bash
cd backend
./mvnw test                    # Run all tests
./mvnw test -Dtest=UserServiceTest  # Run specific test
```

### Frontend Testing
```bash
cd frontend
npm test                       # Run all tests
npm run test:coverage          # Run with coverage report
```

## 🔍 Monitoring & Analytics

### Application Monitoring
- Health check endpoints
- Application metrics with Actuator
- Log aggregation and analysis
- Performance monitoring

### Business Analytics
- Order volume and revenue tracking
- Customer behavior analysis
- Restaurant performance metrics
- Popular dishes and cuisines

## 🤝 Contributing

1. **Fork the repository**
2. **Create your feature branch:** `git checkout -b feature/AmazingFeature`
3. **Commit your changes:** `git commit -m 'Add some AmazingFeature'`
4. **Push to the branch:** `git push origin feature/AmazingFeature`
5. **Open a Pull Request**

### Development Guidelines
- Follow Java coding conventions for backend
- Use ESLint and Prettier for frontend code formatting
- Write comprehensive tests for new features
- Update documentation for API changes
- Ensure responsive design for all UI components

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## 🆘 Support & Help

### Common Issues

**Database Connection Issues:**
```bash
# Check MySQL service status
sudo systemctl status mysql

# Reset MySQL password if needed
sudo mysql_secure_installation
```

**Port Already in Use:**
```bash
# Kill process on port 8080 (backend)
lsof -ti:8080 | xargs kill -9

# Kill process on port 3000 (frontend)  
lsof -ti:3000 | xargs kill -9
```

### Getting Help
- 📧 **Email:** support@fooddeliverysystem.com
- 💬 **Discord:** Join our development community
- 🐛 **Issues:** Report bugs on GitHub Issues
- 📖 **Wiki:** Check our detailed documentation wiki

## 🎉 Acknowledgments

- Zomato for UI/UX inspiration
- Spring Boot community for excellent documentation
- React community for amazing ecosystem
- All contributors and testers

---

**Built with ❤️ by [Your Name]**

*Last updated: [Current Date]*