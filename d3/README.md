# WeMind - Misinformation Detection Platform

A comprehensive web application for detecting misinformation, impersonation, and image misuse with MongoDB database integration.

## 🚀 Features

- **User Authentication**: Secure signup and login with JWT tokens
- **Role-based Access**: Separate dashboards for users and admins
- **MongoDB Integration**: Persistent data storage with Mongoose ODM
- **Real-time Monitoring**: VIP profile tracking and threat detection
- **Responsive Design**: Modern UI with cyber-themed aesthetics
- **Theme Toggle**: Light and dark mode support
- **Security**: Password hashing with bcrypt and JWT authentication

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Font Awesome icons
- Google Fonts (Poppins)
- Responsive design with CSS Grid and Flexbox

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Setup Steps

1. **Clone or download the project files**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure MongoDB**
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/truthguard`
   - Or update the connection string in `config.env`

4. **Set up environment variables**
   - Copy `config.env` to `.env` (if needed)
   - Update MongoDB URI and JWT secret as required

5. **Initialize the database**
   ```bash
   node setup.js
   ```
   This will create the default admin user and sample data.

6. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

7. **Access the application**
   - Open your browser and go to `http://localhost:3000`

## 🔐 Default Login Credentials

### Admin Account
- **Email**: admin@truthguard.com
- **Password**: admin123
- **Access**: Full admin dashboard with VIP management

### User Account
- **Email**: user@truthguard.com
- **Password**: user123
- **Access**: User dashboard with trending feeds

## 📁 Project Structure

```
truthguard/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and animations
├── script.js           # Frontend JavaScript
├── server.js           # Express server and API routes
├── setup.js            # Database initialization script
├── package.json        # Node.js dependencies
├── config.env          # Environment configuration
└── README.md           # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/user/profile` - Get user profile (protected)

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `POST /api/admin/create-default` - Create default admin

### Health Check
- `GET /api/health` - Server health status

## 🎨 Features Overview

### Landing Page
- Hero section with website information
- Features showcase
- Workflow explanation
- Contact information
- Login/Signup buttons

### User Dashboard
- Trending feeds with fake/real indicators
- Analysis tools
- Personal profile management

### Admin Dashboard
- VIP profile management
- Threat monitoring
- User management
- Analytics and reports

### VIP Profiles
- Real-time trending news
- Hashtag tracking
- Mention monitoring
- Threat assessment

## 🔧 Configuration

### MongoDB Connection
Update the connection string in `config.env`:
```
MONGODB_URI=mongodb://localhost:27017/truthguard
```

### JWT Secret
Change the JWT secret for production:
```
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Server Port
Default port is 3000, change if needed:
```
PORT=3000
```

## 🚀 Deployment

### Local Development
1. Ensure MongoDB is running
2. Run `npm install`
3. Run `node setup.js` to initialize database
4. Run `npm start` or `npm run dev`

### Production Deployment
1. Set up MongoDB Atlas or production MongoDB instance
2. Update environment variables
3. Use PM2 or similar process manager
4. Set up reverse proxy (nginx)
5. Enable HTTPS

## 🛡️ Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- CORS protection
- Role-based access control
- Secure session management

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🎯 Future Enhancements

- Real-time notifications
- Advanced threat detection algorithms
- Image analysis capabilities
- Social media integration
- Machine learning models
- API rate limiting
- Email verification
- Password reset functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the code comments
- Create an issue in the repository

---

**WeMind** - Protecting Digital Truth with AI 🛡️✨