# InterviewFlow

Placement Week Scheduler & Live Interview Management System

## Overview

InterviewFlow is a full-stack web application developed to assist placement coordinators in managing interview schedules during placement week. The system automates student shortlisting, interview scheduling, conflict detection, and interview replanning.

## Features

### Student Management
- Add students manually
- Import students from Excel files
- Automatic eligibility verification
- Student withdrawal handling

### Company Management
- Create and manage companies
- Define required skills
- Manage recruitment drives

### Interview Drive Management
- Create interview drives
- Configure interview duration
- Support multiple interview panels
- Support multiple interview rooms

### Automatic Scheduling
- Schedule shortlisted students automatically
- Prevent scheduling conflicts
- Support multi-day placement drives
- Handle lunch breaks and working hours

### Conflict Detection
- Student interview conflicts
- Panel conflicts
- Duplicate company interview prevention

### Replanning Scenarios
- Company Arrives Late
- Student Withdrawal
- Panel Unavailable
- Room Unavailable

### Dashboard & Reports
- Placement dashboard
- Scheduled interview tracking
- Unscheduled interview reporting
- Replanning actions overview

## Technology Stack

### Frontend
- React
- Vite
- Bootstrap 5
- Axios

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

## Project Structure

```text
InterviewFlow/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│
└── README.md
```

## Installation

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Assignment Requirements Covered

- Student Management
- Company Management
- Interview Drive Management
- Student Shortlisting
- Automatic Scheduling
- Conflict Detection
- Replanning Scenarios
- Dashboard Analytics
- Unscheduled Interview Tracking

## Author
Divyashree Jannu
