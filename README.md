# Instant Messaging Platform

> Full-stack instant messaging application developed with React.js and Laravel.

---

#  Overview

This project is a graphical instant messaging platform designed to support multiple simultaneous users.

The system is composed of:

- A centralized backend server built with Laravel
- A rich frontend client built with React.js
- A MySQL database for persistence and security management

The application implements secure authentication, role management, real-time messaging simulation, and user moderation features.

---

#  Technologies Used

## Frontend
- React.js
- Axios
- Bootstrap 5

## Backend
- Laravel
- Laravel Sanctum

## Database
- MySQL

## Environment
- WAMP Server

---

# 🏗 Architecture

## Client Side — MVC Inspired Pattern

The frontend follows an MVC-inspired architecture to separate responsibilities.

### Model
Handles:
- Application state
- Users
- Messages
- Authentication data

### View
Graphical interface components:
- Login page
- Chat space
- User cards
- Message components

### Controller
Handles:
- Events
- API communication
- Axios services
- Interaction between frontend and backend

---

## Server Side — DAO Pattern

The backend uses Laravel Eloquent models as a DAO layer.

This ensures:
- Encapsulation of database access
- Clean separation between business logic and persistence
- Better maintainability

---

#  Database Structure

## USER Table

Stores:
- Username
- Password
- Permission level
- Last connection timestamp

### Permission Levels

| Value | Role |
|------|------|
| 1 | Administrator |
| 2 | Moderator |
| 3 | Normal User |

---

## MESSAGE Table

Stores:
- Message content
- Sender
- Timestamp

---

## LOG Table

Stores:
- Login events
- Logout events
- Messages
- Status changes
- Ban actions

---

#  Security

## Password Encryption

Passwords are never stored in plain text.

The application uses:
- Bcrypt hashing

---

## Laravel Sanctum Authentication

Sanctum is used for:
- Secure API authentication
- Token generation
- Protected routes
- Session security

### Features

- Hashed access tokens
- Token validation
- Expiration management
- Protected API routes

---

## Automatic Password Migration

If an old plain-text password is detected:
- It is automatically hashed after the first successful login.

---

#  Real-Time Messaging

Although the application uses HTTP requests, real-time behavior is simulated through:

## Polling Mechanism

- Automatic refresh every **2 seconds**

## Optimistic UI

Messages appear instantly on the sender interface before server confirmation.

---

#  User Presence System

User status is calculated using `LAST_CONNECTION_TIME`.

| Status | Condition |
|------|------|
| 🟢 Online | Activity < 10 minutes |
| 🟠 Away | Activity between 10–30 minutes |
| ⚫ Offline | No recent activity |

---

#  Role Management

## Normal User
Can:
- Send messages
- View statuses

---

## Moderator
Can:
- Perform normal user actions
- Ban users

---

## Administrator
Has:
- Full permissions
- User role management access

---

#  Ban System

## Backend Protection

A custom middleware `CheckBanned` intercepts every API request.

If a banned user is detected:
- Token is invalidated
- API returns `403 Forbidden`

---

## Frontend Handling

Axios interceptors monitor API responses.

When `403 Forbidden` is received:
- User is disconnected immediately
- Redirected to login page
- Warning message displayed

---

#  Layout Structure

## Login Page

Features:
- Centered authentication card
- Gradient background
- Minimalist interface

---

## Chat Space Layout

### Left Panel (40%)
Contains:
- User list
- User cards
- Avatars
- Roles
- Presence indicators

### Right Panel (60%)
Dedicated to:
- Conversations
- Message history
- Message input

---

#  Messaging Interface

## Chat Bubbles

Inspired by modern messaging platforms:

- Current user messages → Right side (violet)
- Incoming messages → Left side (white)

---

## Presence Indicators

| Color | Status |
|------|------|
| 🟢 Green | Online |
| 🟠 Amber | Away |
| ⚫ Gray | Offline |
| 🔴 Red | Banned |

---

#  Optimization Techniques

## Request Locking

`isFetching` guards prevent server overload during simultaneous requests.

---

## Live Permission Synchronization

User permissions are refreshed automatically without reconnection.

Example:
- A user promoted to Admin gains access instantly.

---

#  Features

- Multi-user instant messaging
- Secure authentication
- Role-based access control
- Ban system
- Real-time polling updates
- Optimistic UI
- User presence detection
- Activity logging
- Responsive interface
- Secure API communication

---

#  Installation

## Backend Setup (Laravel)

```bash
cd backend

composer install

cp .env.example .env

php artisan key:generate

php artisan migrate

php artisan serve
```

---

## Frontend Setup (React)

```bash
cd frontend

npm install

npm start
```

---

#  Environment Configuration

Configure the `.env` file:

```env
DB_DATABASE=messagerie
DB_USERNAME=root
DB_PASSWORD=
```

---

#  API Communication

Axios is used for:
- Authentication
- Profile fetching
- Message loading
- Sending messages
- Error interception

---

#  Conclusion

This project demonstrates:

- Full-stack web development
- MVC and DAO architecture patterns
- Secure authentication practices
- Role-based authorization
- Real-time synchronization concepts
- UI/UX design principles
- Client-server communication mastery

---

# Author

## Sanae Eljaafari
