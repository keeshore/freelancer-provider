from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
import sqlite3
from datetime import datetime, timedelta
import hashlib
import re
import os

app = Flask(__name__)
app.secret_key = 'freelancer_finder_secret_key_2024'

# Make datetime functions available to templates
@app.template_global()
def get_current_date():
    return datetime.now().strftime('%Y-%m-%d')

@app.template_global()
def get_min_birth_date():
    # Minimum age: 18 years
    return (datetime.now() - timedelta(days=18*365)).strftime('%Y-%m-%d')

@app.template_filter('calculate_age')
def calculate_age(birth_date_str):
    try:
        birth_date = datetime.strptime(birth_date_str, '%Y-%m-%d')
        today = datetime.now()
        age = today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))
        return age
    except:
        return 'N/A'

@app.template_filter('format_date')
def format_date(date_str):
    try:
        if not date_str:
            return 'Recently'
        # Handle different date formats
        if len(date_str) >= 10:  # YYYY-MM-DD format
            date_obj = datetime.strptime(date_str[:10], '%Y-%m-%d')
            return date_obj.strftime('%B %Y')
        return 'Recently'
    except:
        return 'Recently'

@app.template_filter('format_date')
def format_date(date_str, format_str='%B %Y'):
    try:
        # If it's already a datetime object, format it directly
        if isinstance(date_str, datetime):
            return date_str.strftime(format_str)
        # If it's a string, try to parse it first
        elif isinstance(date_str, str):
            # Try different datetime formats that SQLite might use
            for fmt in ['%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M:%S.%f', '%Y-%m-%d']:
                try:
                    dt = datetime.strptime(date_str, fmt)
                    return dt.strftime(format_str)
                except ValueError:
                    continue
        return 'Recently'
    except:
        return 'Recently'

# Database configuration
DATABASE = 'freelancer_finder.db'

def get_db_connection():
    """Create and return a database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_database():
    """Initialize the database with required tables"""
    conn = get_db_connection()
    
    # Create users table
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            description TEXT,
            profession TEXT NOT NULL,
            date_of_birth DATE NOT NULL,
            experience INTEGER NOT NULL,
            user_type TEXT NOT NULL CHECK (user_type IN ('Worker', 'Client')),
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone(phone):
    """Validate phone number format"""
    pattern = r'^[\+]?[1-9][\d]{0,15}$'
    return re.match(pattern, phone.replace('-', '').replace(' ', '').replace('(', '').replace(')', '')) is not None

# Initialize database when app starts
with app.app_context():
    init_database()

@app.route('/')
def landing():
    """Landing page route"""
    return render_template('landing.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    """Registration page route"""
    if request.method == 'POST':
        # Get form data
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip().lower()
        phone = request.form.get('phone', '').strip()
        description = request.form.get('description', '').strip()
        profession = request.form.get('profession', '').strip()
        date_of_birth = request.form.get('date_of_birth', '').strip()
        experience = request.form.get('experience', '').strip()
        user_type = request.form.get('user_type', '').strip()
        password = request.form.get('password', '').strip()
        confirm_password = request.form.get('confirm_password', '').strip()
        
        # Validation
        errors = []
        
        if not name:
            errors.append('Name is required')
        if not email:
            errors.append('Email is required')
        elif not validate_email(email):
            errors.append('Please enter a valid email address')
        if not phone:
            errors.append('Phone number is required')
        elif not validate_phone(phone):
            errors.append('Please enter a valid phone number')
        if not profession:
            errors.append('Profession is required')
        if not date_of_birth:
            errors.append('Date of birth is required')
        if not experience:
            errors.append('Experience is required')
        elif not experience.isdigit() or int(experience) < 0:
            errors.append('Experience must be a positive number')
        if not user_type or user_type not in ['Worker', 'Client']:
            errors.append('Please select user type (Worker or Client)')
        if not password:
            errors.append('Password is required')
        elif len(password) < 6:
            errors.append('Password must be at least 6 characters long')
        if password != confirm_password:
            errors.append('Passwords do not match')
        
        # Check if email already exists
        if not errors:
            conn = get_db_connection()
            existing_user = conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
            if existing_user:
                errors.append('Email already registered')
            conn.close()
        
        if errors:
            for error in errors:
                flash(error, 'error')
            return render_template('register.html')
        
        # Insert user into database
        try:
            conn = get_db_connection()
            conn.execute('''
                INSERT INTO users (name, email, phone, description, profession, date_of_birth, experience, user_type, password)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (name, email, phone, description, profession, date_of_birth, int(experience), user_type, hash_password(password)))
            conn.commit()
            conn.close()
            
            flash('Registration successful! Please login.', 'success')
            return redirect(url_for('login'))
        except Exception as e:
            flash('Registration failed. Please try again.', 'error')
            return render_template('register.html')
    
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    """Login page route"""
    if request.method == 'POST':
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '').strip()
        
        if not email or not password:
            flash('Please enter both email and password', 'error')
            return render_template('login.html')
        
        # Verify user credentials
        conn = get_db_connection()
        user = conn.execute(
            'SELECT * FROM users WHERE email = ? AND password = ?',
            (email, hash_password(password))
        ).fetchone()
        conn.close()
        
        if user:
            session['user_id'] = user['id']
            session['user_name'] = user['name']
            session['user_type'] = user['user_type']
            flash(f'Welcome back, {user["name"]}!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid email or password', 'error')
            return render_template('login.html')
    
    return render_template('login.html')

@app.route('/dashboard')
def dashboard():
    """Dashboard route - requires login"""
    if 'user_id' not in session:
        flash('Please login to access dashboard', 'error')
        return redirect(url_for('login'))
    
    return render_template('dashboard.html')

@app.route('/view-profiles')
def view_profiles():
    """View all profiles route"""
    if 'user_id' not in session:
        flash('Please login to view profiles', 'error')
        return redirect(url_for('login'))
    
    conn = get_db_connection()
    users = conn.execute('''
        SELECT id, name, email, phone, description, profession, date_of_birth, experience, user_type
        FROM users
        ORDER BY created_at DESC
    ''').fetchall()
    conn.close()
    
    return render_template('view_profiles.html', users=users)

@app.route('/my-profile', methods=['GET', 'POST'])
def my_profile():
    """My profile route - view and edit"""
    if 'user_id' not in session:
        flash('Please login to access your profile', 'error')
        return redirect(url_for('login'))
    
    conn = get_db_connection()
    
    if request.method == 'POST':
        # Update profile
        name = request.form.get('name', '').strip()
        phone = request.form.get('phone', '').strip()
        description = request.form.get('description', '').strip()
        profession = request.form.get('profession', '').strip()
        date_of_birth = request.form.get('date_of_birth', '').strip()
        experience = request.form.get('experience', '').strip()
        
        # Validation
        errors = []
        
        if not name:
            errors.append('Name is required')
        if not phone:
            errors.append('Phone number is required')
        elif not validate_phone(phone):
            errors.append('Please enter a valid phone number')
        if not profession:
            errors.append('Profession is required')
        if not date_of_birth:
            errors.append('Date of birth is required')
        if not experience:
            errors.append('Experience is required')
        elif not experience.isdigit() or int(experience) < 0:
            errors.append('Experience must be a positive number')
        
        if errors:
            for error in errors:
                flash(error, 'error')
        else:
            # Update user in database
            try:
                conn.execute('''
                    UPDATE users 
                    SET name = ?, phone = ?, description = ?, profession = ?, date_of_birth = ?, experience = ?
                    WHERE id = ?
                ''', (name, phone, description, profession, date_of_birth, int(experience), session['user_id']))
                conn.commit()
                session['user_name'] = name  # Update session name
                flash('Profile updated successfully!', 'success')
            except Exception as e:
                flash('Failed to update profile. Please try again.', 'error')
    
    # Get user profile
    user = conn.execute('SELECT * FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    conn.close()
    
    if not user:
        flash('User not found', 'error')
        return redirect(url_for('login'))
    
    return render_template('my_profile.html', user=user)

@app.route('/logout')
def logout():
    """Logout route"""
    session.clear()
    flash('You have been logged out successfully', 'success')
    return redirect(url_for('landing'))

# API endpoint for getting fresh profile data (for real-time updates)
@app.route('/api/profiles')
def api_profiles():
    """API endpoint to get all profiles"""
    if 'user_id' not in session:
        return jsonify({'error': 'Unauthorized'}), 401
    
    conn = get_db_connection()
    users = conn.execute('''
        SELECT id, name, email, phone, description, profession, date_of_birth, experience, user_type
        FROM users
        ORDER BY created_at DESC
    ''').fetchall()
    conn.close()
    
    profiles = []
    for user in users:
        profiles.append({
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'phone': user['phone'],
            'description': user['description'],
            'profession': user['profession'],
            'date_of_birth': user['date_of_birth'],
            'experience': user['experience'],
            'user_type': user['user_type']
        })
    
    return jsonify(profiles)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)