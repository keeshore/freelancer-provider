# Freelancer Finder Web Application

A comprehensive web application that connects freelancers with clients. Built with Flask, Bootstrap, and SQLite3.

## Features

- **User Registration & Authentication**: Secure user registration and login system
- **Dual User Types**: Support for both Workers (freelancers) and Clients
- **Profile Management**: Complete profile creation and editing capabilities
- **Profile Discovery**: Browse and search through user profiles with advanced filtering
- **Responsive Design**: Mobile-friendly interface using Bootstrap 5
- **Real-time Updates**: Dynamic profile updates without page refresh
- **Professional UI**: Modern, clean design with smooth animations

## Technology Stack

- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, Bootstrap 5, JavaScript
- **Database**: SQLite3
- **Icons**: Font Awesome 6
- **Fonts**: Inter (Google Fonts)

## Project Structure

```
freelancer-finder/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── README.md             # Project documentation
├── freelancer_finder.db  # SQLite database (auto-created)
├── templates/            # HTML templates
│   ├── base.html         # Base template with navigation
│   ├── landing.html      # Landing/home page
│   ├── register.html     # User registration form
│   ├── login.html        # Login form
│   ├── dashboard.html    # User dashboard
│   ├── view_profiles.html # Browse all profiles
│   └── my_profile.html   # Edit user profile
└── static/               # Static assets
    ├── css/
    │   └── style.css     # Custom CSS styles
    └── js/
        └── script.js     # Custom JavaScript
```

## Installation & Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

### Step 1: Clone/Download the Project

Download or clone this project to your local machine.

### Step 2: Create Virtual Environment (Recommended)

```bash
# Navigate to project directory
cd freelancer-finder

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## Usage Guide

### 1. Landing Page
- Visit `http://localhost:5000`
- Choose between "Create Account" or "Login"

### 2. User Registration
- Fill out the registration form with:
  - Full Name
  - Email Address (unique)
  - Phone Number
  - Profession
  - Years of Experience
  - Date of Birth
  - User Type (Worker or Client)
  - Password (minimum 6 characters)
  - Optional bio/description
- Submit to create account

### 3. Login
- Use registered email and password
- Access your personalized dashboard

### 4. Dashboard
- View quick statistics
- Navigate to "View Profiles" or "My Profile"
- See personalized tips based on user type

### 5. View Profiles
- Browse all registered users
- Filter by user type (Worker/Client)
- Filter by experience level
- Search by name, profession, or description
- Contact users via email or phone
- Copy contact information to clipboard

### 6. My Profile
- Edit personal information
- Update professional details
- Modify bio/description
- View read-only account information

## Database Schema

### Users Table

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| name | TEXT | Full name |
| email | TEXT | Email address (unique) |
| phone | TEXT | Phone number |
| description | TEXT | Bio/description (optional) |
| profession | TEXT | Profession/job title |
| date_of_birth | DATE | Date of birth |
| experience | INTEGER | Years of experience |
| user_type | TEXT | 'Worker' or 'Client' |
| password | TEXT | Hashed password |
| created_at | DATETIME | Registration timestamp |

## Features in Detail

### Security Features
- Password hashing using SHA-256
- Form validation on both client and server side
- SQL injection prevention
- Session management
- CSRF protection

### User Experience
- Responsive design for all screen sizes
- Loading states and animations
- Form validation with real-time feedback
- Copy-to-clipboard functionality
- Professional styling with Bootstrap 5

### Search & Filter
- Real-time search across names, professions, and descriptions
- Filter by user type (Worker/Client)
- Filter by experience levels (0-2, 3-5, 6-10, 10+ years)
- Live update of visible results count

## Customization

### Styling
- Modify `static/css/style.css` for custom styles
- CSS variables for easy color theming
- Bootstrap classes for rapid development

### Functionality
- Add new routes in `app.py`
- Create new templates in `templates/`
- Extend JavaScript functionality in `static/js/script.js`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Landing page |
| `/register` | GET/POST | User registration |
| `/login` | GET/POST | User login |
| `/dashboard` | GET | User dashboard |
| `/view-profiles` | GET | Browse profiles |
| `/my-profile` | GET/POST | Edit profile |
| `/logout` | GET | User logout |
| `/api/profiles` | GET | JSON API for profiles |

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Running in Debug Mode
```bash
python app.py
```
Debug mode is enabled by default for development.

### Database Reset
To reset the database, simply delete `freelancer_finder.db` file. It will be recreated automatically on next run.

## Production Deployment

For production deployment:

1. Set `debug=False` in `app.py`
2. Use a production WSGI server like Gunicorn
3. Configure proper database (PostgreSQL/MySQL)
4. Set up environment variables for sensitive data
5. Use HTTPS
6. Set up proper logging

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Change the port in `app.py`: `app.run(port=5001)`

2. **Database Locked**
   - Close any database browser connections
   - Restart the application

3. **Templates Not Found**
   - Ensure you're running from the project root directory

4. **Static Files Not Loading**
   - Check file paths in templates
   - Ensure static folder structure is correct

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For support or questions, please create an issue in the project repository.