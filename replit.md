# Overview

CropDoc is an AI-powered crop disease prediction web application designed to help farmers diagnose plant diseases through image analysis. The application allows users to upload crop images, receive disease predictions with confidence scores, and access treatment recommendations. It features a farmer community platform for knowledge sharing and includes multi-language support for accessibility across different regions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a single-page application (SPA) architecture with vanilla JavaScript and component-based organization. The frontend is structured with separate JavaScript modules for different features:
- **Component System**: Modular components for ImageUpload, Results, Dashboard, and Community features
- **Page Navigation**: Client-side routing system that dynamically shows/hides page content
- **Responsive Design**: Tailwind CSS framework for mobile-first responsive layouts
- **User Interface**: Clean, farmer-friendly interface with intuitive navigation and visual feedback

## Backend Architecture
Flask-based REST API with a lightweight, file-based storage approach:
- **Web Framework**: Flask with CORS enabled for cross-origin requests
- **File Processing**: Image upload handling with 16MB file size limits
- **Disease Database**: JSON-based disease information storage containing descriptions, remedies, and preventive measures
- **Prediction System**: Placeholder architecture for AI model integration (disease prediction logic not yet implemented)

## Data Storage Solutions
File-based JSON storage system for development and prototyping:
- **Disease Database**: Static JSON file containing disease information, remedies, and treatment guidelines
- **User Data**: JSON file storing prediction history and community posts
- **Session Storage**: Browser-based storage for user preferences and temporary data

## Core Features
- **Image Analysis**: Upload interface supporting both file selection and camera capture
- **Disease Prediction**: AI-powered disease identification with confidence scoring
- **Treatment Recommendations**: Detailed remedies and preventive measures for each disease
- **Community Platform**: Discussion forum for farmers to share experiences and ask questions
- **Analytics Dashboard**: Visual representation of disease trends and prediction statistics
- **Multi-language Support**: Translation system with Google Translate API integration
- **Text-to-Speech**: Accessibility features for audio content delivery

## Design Patterns
- **Component-Based Architecture**: Modular JavaScript components for maintainable code
- **MVC Pattern**: Clear separation between data models (JSON), views (HTML templates), and controllers (Flask routes)
- **Progressive Enhancement**: Core functionality works without JavaScript, enhanced features added progressively
- **Mobile-First Design**: Responsive design prioritizing mobile and tablet users

# External Dependencies

## Frontend Libraries
- **Tailwind CSS**: Utility-first CSS framework for responsive design and consistent styling
- **Font Awesome**: Icon library for user interface elements and visual indicators
- **Browser APIs**: File API for image uploads, Camera API for direct photo capture, Web Speech API for text-to-speech functionality

## Backend Framework
- **Flask**: Lightweight Python web framework for API endpoints and template rendering
- **Flask-CORS**: Cross-Origin Resource Sharing support for frontend-backend communication

## Translation Services
- **Google Translate API**: Machine translation service for multi-language support across Hindi, Spanish, French, Telugu, and Tamil

## Development Tools
- **Python Requests Library**: HTTP client for external API communication
- **Base64 Encoding**: Image data processing and transmission
- **JSON**: Data serialization for storage and API responses

## Infrastructure Requirements
- **File Storage**: Local filesystem for JSON databases and uploaded images
- **Environment Variables**: Configuration management for API keys and sensitive data
- **Static File Serving**: Flask static file handling for CSS, JavaScript, and image assets