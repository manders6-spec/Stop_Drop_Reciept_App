# Stop Drop Receipt

Stop Drop Receipt is a free, web-based receipt management application designed for small businesses. It provides employees with a simple way to submit and organize receipts while allowing administrators to manage receipt records across their organization.

The application was developed as a senior computer science capstone project at the University of North Carolina Asheville.

## Features

### Receipt Management
- Upload and store receipt images
- Automatically extract receipt information using Google Document AI (OCR)
- Manually enter or correct receipt information
- View, search, sort, edit, and delete receipts
- Export receipt records to CSV
- View who last edited a receipt
- Detect duplicate receipt uploads using SHA-256 hashing

These features are available on both employee and administrator dashboards, with access limited according to the user's role and organization.

### Employee Features
- Create an account using a business signup code
- View and manage personal receipt records
- Upload receipts and use OCR scanning
- Export personal receipt records to CSV

### Administrator Features
- Register a business and manage employee accounts
- View and manage receipts submitted by employees within the organization
- Organize receipts using collapsible tables for each employee
- Upload receipts and use OCR scanning
- Export all employee receipt records to CSV
- Archive and restore employee accounts while preserving receipt history

### Additional Features
- Role-based authentication with hashed passwords and sessions
- Support for multiple businesses with separate employee accounts and receipt records
- Receipt image storage and retrieval

## Tech Stack

**Frontend**
- React (Vite)
- Material UI
- JavaScript

**Backend**
- Node.js
- Express
- REST API

**Database**
- PostgreSQL

**Other Technologies**
- Google Document AI (OCR)
- Git and GitHub

## Project Structure

```text
receipt-app/
├── client/     # React frontend
└── server/     # Express backend
```

## Running the Application Locally

### Prerequisites

- Node.js and npm
- PostgreSQL
- Google Cloud Document AI access and credentials

The application requires a configured PostgreSQL database and the appropriate backend environment variables, including the database connection and Google Document AI configuration.

### 1. Start the Backend

Open a terminal in the project directory:

```bash
cd server
node index.js
```

### 2. Start the Frontend

Open a second terminal:

```bash
cd client
npm run dev
```

### 3. Open the Application

Once both servers are running, open:

http://localhost:5173

## Development and Testing

The application was developed and tested locally.

Testing included receipt uploading, OCR extraction, manual corrections, searching, sorting, CSV exporting, role-based access, duplicate detection, and employee archiving.

During final testing, 12 sample receipts were uploaded across three employee accounts. Google Document AI extracted the required information without manual corrections for 10 of the 12 receipts.

Feedback from classmates, the project professor, the project mentor, and the original intended user contributed to improvements throughout development.

## Project Status

The core functionality of Stop Drop Receipt is complete and operational in the local development environment.

The application has not yet been publicly deployed. Future improvements include public deployment and improved mobile compatibility.

## Author

Matt Anderson  
B.S. Computer Science  
University of North Carolina Asheville  
Fall 2026